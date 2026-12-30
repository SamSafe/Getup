export const categories = ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Shoes', 'Headwear', 'Accessories'] as const;
export type Category = typeof categories[number];
export type Garment = { id: string; category: Category; name: string; status: import('./availability').Status };

const singular: Record<Category, string> = {
  Tops: 'Top', Bottoms: 'Bottoms', Dresses: 'Dress', Outerwear: 'Outerwear',
  Shoes: 'Shoes', Headwear: 'Hat', Accessories: 'Accessory',
};
export function garmentLabel(item: {category: Category; name?: string}) {
  return item.name?.trim() || singular[item.category];
}

export function closetCategory(value: unknown): Category | null {
  return categories.find(category => category === value) ?? null;
}

const categoryCheck = `CHECK (category IN (${categories.map(c => `'${c}'`).join(', ')}))`;
// The first release's table. migrations bring it up to date on new and existing phones alike.
export const createCloset = `CREATE TABLE IF NOT EXISTS garments (
  id TEXT PRIMARY KEY NOT NULL,
  category TEXT NOT NULL ${categoryCheck}
)`;

// Entry N upgrades PRAGMA user_version N to N + 1. Run with foreign keys off, inside a transaction.
// 0: adds garment names and Dresses, and stops a deleted outfit's id from being reused by a planned day.
export const migrations = [`
  CREATE TABLE garments_next (
    id TEXT PRIMARY KEY NOT NULL,
    category TEXT NOT NULL ${categoryCheck},
    name TEXT NOT NULL DEFAULT ''
  );
  INSERT INTO garments_next(rowid, id, category) SELECT rowid, id, category FROM garments;
  DROP TABLE garments;
  ALTER TABLE garments_next RENAME TO garments;
  CREATE UNIQUE INDEX garment_category_key ON garments (category, id);
  CREATE TABLE outfits_next (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK(length(trim(name)) > 0)
  );
  INSERT INTO outfits_next(id, name) SELECT id, name FROM outfits;
  DROP TABLE outfits;
  ALTER TABLE outfits_next RENAME TO outfits;`];

export const photoSchema = `CREATE TABLE IF NOT EXISTS garment_photos (
  garment_id TEXT PRIMARY KEY REFERENCES garments(id), photo_id TEXT NOT NULL UNIQUE
)`;
export const linkPhoto = `INSERT INTO garment_photos (garment_id, photo_id) VALUES (?, ?)
  ON CONFLICT(garment_id) DO UPDATE SET photo_id = excluded.photo_id`;
export const currentPhotos = `SELECT g.id, coalesce(p.photo_id, g.id) AS photo
  FROM garments g LEFT JOIN garment_photos p ON p.garment_id = g.id`;

type ImportDestination = {
  copyPreview: () => void;
  record: () => void;
  discardCopy: () => void;
};

// Keep the reviewed preview available for a retry if the durable save fails.
export function commitImport(destination: ImportDestination) {
  try {
    destination.copyPreview();
    destination.record();
  } catch (error) {
    destination.discardCopy();
    throw error;
  }
}
