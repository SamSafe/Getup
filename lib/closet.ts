import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';
import { commitImport, createCloset, currentPhotos, linkPhoto, photoSchema, type Category, type Garment } from './garments';

import { insertAvailableSlot, loadSlots, outfitSchema, snapshotSlots, wearSlot, type Slot } from './outfits';

import { availabilitySchema, closetInventory, groupLooks, lookAvailability, markAbsent, markAvailable,
  type LookRow, type Status } from './availability';

const directory = new Directory(Paths.document, 'garments');
const photoIds = new Map<string, string>();
let database: SQLiteDatabase | undefined;

function openCloset() {
  if (database) return database;
  const db = openDatabaseSync('personal-closet.db');
  try {
    db.execSync('PRAGMA foreign_keys = ON');
    db.execSync(createCloset);
    db.execSync(outfitSchema);
    db.execSync(availabilitySchema);
    directory.create({idempotent: true, intermediates: true});
    db.execSync(photoSchema);
    photoIds.clear();
    for (const row of db.getAllSync<{id:string; photo:string}>(currentPhotos)) photoIds.set(row.id, row.photo);
    const ids = new Set(photoIds.values());
    // Recover a copy left between copying the preview and inserting its row.
    for (const entry of directory.list()) {
      if (entry instanceof File && /^[0-9a-f]{32}\.jpg$/.test(entry.name) &&
          !ids.has(entry.name.slice(0, -4))) entry.delete();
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

export function garmentUri(id: string) {
  return new File(directory, (photoIds.get(id) ?? id) + '.jpg').uri;
}

export async function preparePreview(uri: string) {
  const context = ImageManipulator.manipulate(uri, {maxWidth: 1600, maxHeight: 1600});
  try {
    const image = await context.renderAsync();
    try {
      const result = await image.saveAsync({format: SaveFormat.JPEG, compress: 0.86});
      return new File(result.uri);
    } finally { image.release(); }
  } finally { context.release(); }
}

export function saveGarment(preview: File, category: Category): Garment {
  const db = openCloset();
  const {id} = db.getFirstSync<{id: string}>('SELECT lower(hex(randomblob(16))) AS id')!;
  const destination = new File(directory, id + '.jpg');
  commitImport({
    copyPreview: () => preview.copySync(destination),
    record: () => db.withTransactionSync(() => {
      db.runSync('INSERT INTO garments (id, category) VALUES (?, ?)', id, category);
      db.runSync(wearSlot, category, id);
    }),
    discardCopy: () => { if (destination.exists) destination.delete(); },
  });
  return {id, category, status: 'Available'};
}

export function repairPhoto(id: string, preview: File) {
  const db = openCloset();
  const {photo} = db.getFirstSync<{photo:string}>('SELECT lower(hex(randomblob(16))) AS photo')!;
  const destination = new File(directory, photo + '.jpg');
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

export function wearGarment(item: Garment) {
  openCloset().runSync(wearSlot, item.category, item.id);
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

export function savePersonalLook(name: string) {
  const db = openCloset();
  let savedId = 0;
  db.withTransactionSync(() => {
    const row = db.runSync('INSERT INTO outfits(name) VALUES (?)', name.trim() || 'My outfit');
    const slots = db.runSync(snapshotSlots, row.lastInsertRowId);
    if (!slots.changes) throw new Error('Choose a garment before saving.');
    savedId = row.lastInsertRowId;
  });
  return savedId;
}

export function openPersonalLook(id: number) {
  const db = openCloset();
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM draft_slots');
    if (!db.runSync(loadSlots, id).changes) throw new Error('This outfit is unavailable.');
  });
}

export function readLookSlots(id: number) {
  return openCloset().getAllSync<Garment>(`SELECT s.category, s.garment_id AS id,
    coalesce(a.status, 'Available') AS status FROM outfit_slots s
    LEFT JOIN garment_absences a ON a.garment_id = s.garment_id WHERE s.outfit_id = ?
    ORDER BY s.category`, id);
}

export function saveAvailableLook(name: string, slots: Slot[]) {
  const db = openCloset();
  if (!slots.length) throw new Error('Choose at least one piece.');
  db.withTransactionSync(() => {
    const outfit = db.runSync('INSERT INTO outfits(name) VALUES (?)', name.trim() || 'My outfit');
    for (const slot of slots) {
      const saved = db.runSync(insertAvailableSlot, outfit.lastInsertRowId, slot.category, slot.id);
      if (!saved.changes) throw new Error('A piece is unavailable.');
    }
  });
}
