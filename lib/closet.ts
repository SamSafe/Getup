import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';
import { cropPixels, type Crop } from './crop';
import { commitImport, createCloset, currentPhotos, linkPhoto, migrations, photoSchema, type Category, type Garment } from './garments';

import { insertAvailableSlot, loadSlots, outfitSchema, replacedBy, snapshotSlots, wearSlot, type Slot } from './outfits';

import { availabilitySchema, closetInventory, groupLooks, lookAvailability, markAbsent, markAvailable,
  type LookRow, type Status } from './availability';

const directory = new Directory(Paths.document, 'garments');
// Values without an extension are JPEGs. Cut-outs carry theirs, as in 'abc.png'.
const photoIds = new Map<string, string>();
let database: SQLiteDatabase | undefined;

function migrate(db: SQLiteDatabase) {
  const {user_version} = db.getFirstSync<{user_version: number}>('PRAGMA user_version')!;
  for (let version = user_version; version < migrations.length; version++) {
    db.withTransactionSync(() => {
      db.execSync(migrations[version]);
      db.execSync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}

function openCloset() {
  if (database) return database;
  const db = openDatabaseSync('personal-closet.db');
  try {
    // Rebuilding a table would delete the rows that refer to it with foreign keys on.
    db.execSync('PRAGMA foreign_keys = OFF');
    db.execSync(createCloset);
    db.execSync(outfitSchema);
    db.execSync(availabilitySchema);
    directory.create({idempotent: true, intermediates: true});
    db.execSync(photoSchema);
    migrate(db);
    db.execSync('PRAGMA foreign_keys = ON');
    photoIds.clear();
    for (const row of db.getAllSync<{id:string; photo:string}>(currentPhotos)) photoIds.set(row.id, row.photo);
    const names = new Set([...photoIds.values()].map(fileName));
    // Recover a copy left between copying the preview and inserting its row.
    for (const entry of directory.list()) {
      if (entry instanceof File && /^[0-9a-f]{32}\.(jpg|png)$/.test(entry.name) &&
          !names.has(entry.name)) entry.delete();
    }
    database = db;
    return db;
  } catch (error) {
    db.closeSync();
    throw error;
  }
}

export function listGarments() {
  return openCloset().getAllSync<Garment>(closetInventory);
}

function fileName(photo: string) {
  return photo.includes('.') ? photo : photo + '.jpg';
}

function photoFile(id: string) {
  return new File(directory, fileName(photoIds.get(id) ?? id));
}

export function garmentUri(id: string) {
  return photoFile(id).uri;
}

export function isCutout(uri: string) {
  return uri.endsWith('.png');
}

export type Preview = {file: File; width: number; height: number};

export async function preparePreview(uri: string, crop?: {area: Crop; width: number; height: number}): Promise<Preview> {
  const context = ImageManipulator.manipulate(uri, {maxWidth: 1600, maxHeight: 1600});
  try {
    if (crop) context.crop(cropPixels(crop.area, crop.width, crop.height));
    const image = await context.renderAsync();
    try {
      const {uri, width, height} = await image.saveAsync({format: SaveFormat.JPEG, compress: 0.86});
      return {file: new File(uri), width, height};
    } finally { image.release(); }
  } finally { context.release(); }
}

function wear(db: SQLiteDatabase, {category, id}: Slot) {
  for (const replaced of replacedBy(category)) db.runSync('DELETE FROM draft_slots WHERE category = ?', replaced);
  db.runSync(wearSlot, category, id);
}

export function saveGarment(preview: File, category: Category, name: string): Garment {
  const db = openCloset();
  const {id} = db.getFirstSync<{id: string}>('SELECT lower(hex(randomblob(16))) AS id')!;
  const photo = isCutout(preview.uri) ? id + '.png' : id;
  const destination = new File(directory, fileName(photo));
  commitImport({
    copyPreview: () => preview.copySync(destination),
    record: () => db.withTransactionSync(() => {
      db.runSync('INSERT INTO garments (id, category, name) VALUES (?, ?, ?)', id, category, name.trim());
      if (photo !== id) db.runSync(linkPhoto, id, photo);
      wear(db, {category, id});
    }),
    discardCopy: () => { if (destination.exists) destination.delete(); },
  });
  photoIds.set(id, photo);
  return {id, category, name: name.trim(), status: 'Available'};
}

export function renameGarment(id: string, name: string) {
  openCloset().runSync('UPDATE garments SET name = ? WHERE id = ?', name.trim(), id);
}

export function outfitsUsing(id: string) {
  return openCloset().getAllSync<{name: string}>(`SELECT o.name FROM outfits o
    JOIN outfit_slots s ON s.outfit_id = o.id WHERE s.garment_id = ? ORDER BY o.id DESC`, id).map(row => row.name);
}

// Saved outfits follow the garment to its new type. Returns the outfits that already have a piece there,
// in which case nothing changes.
export function changeCategory(id: string, category: Category): string[] {
  const db = openCloset();
  const taken = replacedBy(category);
  const clashes = db.getAllSync<{name: string}>(`SELECT DISTINCT o.name FROM outfits o
    JOIN outfit_slots mine ON mine.outfit_id = o.id AND mine.garment_id = ?
    JOIN outfit_slots other ON other.outfit_id = o.id AND other.garment_id <> mine.garment_id
    WHERE other.category IN (${taken.map(() => '?').join(', ')})`, id, ...taken).map(row => row.name);
  if (clashes.length) return clashes;
  db.withTransactionSync(() => {
    db.execSync('PRAGMA defer_foreign_keys = ON');
    db.runSync('DELETE FROM draft_slots WHERE garment_id = ?', id);
    db.runSync('UPDATE garments SET category = ? WHERE id = ?', category, id);
    db.runSync('UPDATE outfit_slots SET category = ? WHERE garment_id = ?', category, id);
  });
  return [];
}

// Foreign keys refuse this while a saved outfit uses the garment. Check outfitsUsing first to explain why.
export function deleteGarment(id: string) {
  const db = openCloset();
  const photo = photoFile(id);
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM draft_slots WHERE garment_id = ?', id);
    db.runSync('DELETE FROM garment_photos WHERE garment_id = ?', id);
    db.runSync('DELETE FROM garments WHERE id = ?', id);
  });
  photoIds.delete(id);
  // The next launch clears a photo that can't be removed now.
  try { if (photo.exists) photo.delete(); } catch {}
}

export function repairPhoto(id: string, preview: File) {
  const db = openCloset();
  const {name} = db.getFirstSync<{name: string}>('SELECT lower(hex(randomblob(16))) AS name')!;
  const photo = isCutout(preview.uri) ? name + '.png' : name;
  const destination = new File(directory, fileName(photo));
  commitImport({
    copyPreview: () => preview.copySync(destination),
    record: () => db.runSync(linkPhoto, id, photo),
    discardCopy: () => { if (destination.exists) destination.delete(); },
  });
  photoIds.set(id, photo);
}

export function setGarmentStatuses(changes: Pick<Garment, 'id' | 'status'>[]) {
  const db = openCloset();
  db.withTransactionSync(() => {
    for (const {id, status} of changes) {
      if (status === 'Available') db.runSync(markAvailable, id);
      else db.runSync(markAbsent, id, status);
    }
  });
}

export function wearGarment(item: Slot) {
  const db = openCloset();
  db.withTransactionSync(() => wear(db, item));
}

export function replaceDraft(slots: Slot[]) {
  const db = openCloset();
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM draft_slots');
    for (const slot of slots) db.runSync(wearSlot, slot.category, slot.id);
  });
}

export function removeSlot(category: Category) {
  openCloset().runSync('DELETE FROM draft_slots WHERE category = ?', category);
}

export function readDraft() {
  return openCloset().getAllSync<Slot>('SELECT category, garment_id AS id FROM draft_slots');
}

export function personalLooks() {
  return groupLooks(openCloset().getAllSync<LookRow>(lookAvailability));
}

function insertLook(db: SQLiteDatabase, name: string) {
  const id = db.runSync('INSERT INTO outfits(name) VALUES (?)', name.trim() || 'New outfit').lastInsertRowId;
  if (!name.trim()) db.runSync("UPDATE outfits SET name = 'Outfit ' || id WHERE id = ?", id);
  return id;
}

export function savePersonalLook(name = '') {
  const db = openCloset();
  let id = 0;
  db.withTransactionSync(() => {
    id = insertLook(db, name);
    if (!db.runSync(snapshotSlots, id).changes) throw new Error('Choose a garment before saving.');
  });
  return id;
}

export function renameLook(id: number, name: string) {
  openCloset().runSync('UPDATE outfits SET name = ? WHERE id = ?', name.trim(), id);
}

export function deleteLook(id: number) {
  const db = openCloset();
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM outfit_slots WHERE outfit_id = ?', id);
    db.runSync('DELETE FROM outfits WHERE id = ?', id);
  });
}

export function openPersonalLook(id: number) {
  const db = openCloset();
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM draft_slots');
    if (!db.runSync(loadSlots, id).changes) throw new Error('This outfit is unavailable.');
  });
}

export function readLookSlots(id: number) {
  return openCloset().getAllSync<Garment>(`SELECT s.category, s.garment_id AS id, g.name,
    coalesce(a.status, 'Available') AS status FROM outfit_slots s
    JOIN garments g ON g.id = s.garment_id
    LEFT JOIN garment_absences a ON a.garment_id = s.garment_id WHERE s.outfit_id = ?
    ORDER BY s.category`, id);
}

export function saveAvailableLook(name: string, slots: Slot[]) {
  const db = openCloset();
  if (!slots.length) throw new Error('Choose at least one piece.');
  let id = 0;
  db.withTransactionSync(() => {
    id = insertLook(db, name);
    for (const slot of slots) {
      if (!db.runSync(insertAvailableSlot, id, slot.category, slot.id).changes) throw new Error('A piece is unavailable.');
    }
  });
  return id;
}
