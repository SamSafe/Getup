import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';
import { commitImport, createCloset, type Category, type Garment } from './garments';

const directory = new Directory(Paths.document, 'garments');
let database: SQLiteDatabase | undefined;

function openCloset() {
  if (database) return database;
  const db = openDatabaseSync('personal-closet.db');
  try {
    db.execSync(createCloset);
    directory.create({idempotent: true, intermediates: true});
    const ids = new Set(db.getAllSync<{id: string}>('SELECT id FROM garments').map(row => row.id));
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
  return openCloset().getAllSync<Garment>('SELECT id, category FROM garments ORDER BY rowid DESC');
}

export function garmentUri(id: string) {
  return new File(directory, id + '.jpg').uri;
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
    record: () => { db.runSync('INSERT INTO garments (id, category) VALUES (?, ?)', id, category); },
    discardCopy: () => { if (destination.exists) destination.delete(); },
  });
  return {id, category};
}
