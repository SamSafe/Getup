import type { Category } from './garments';

export type Slot = {category: Category; id: string};


export function samePieces(left: Slot[], right: Slot[]) {
  return left.length === right.length && left.every(piece =>
    right.some(other => other.category === piece.category && other.id === piece.id));
}

export const outfitSchema = `
  CREATE UNIQUE INDEX IF NOT EXISTS garment_category_key ON garments (category, id);
  CREATE TABLE IF NOT EXISTS draft_slots (
    category TEXT NOT NULL PRIMARY KEY,
    garment_id TEXT NOT NULL,
    FOREIGN KEY (category, garment_id) REFERENCES garments(category, id)
  );
  CREATE TABLE IF NOT EXISTS outfits (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL CHECK(length(trim(name)) > 0)
  );
  CREATE TABLE IF NOT EXISTS outfit_slots (
    outfit_id INTEGER NOT NULL REFERENCES outfits(id),
    category TEXT NOT NULL,
    garment_id TEXT NOT NULL,
    PRIMARY KEY (outfit_id, category),
    FOREIGN KEY (category, garment_id) REFERENCES garments(category, id)
  );`;

export const insertAvailableSlot = `INSERT INTO outfit_slots(outfit_id, category, garment_id)
  SELECT ?, g.category, g.id FROM garments g WHERE g.category = ? AND g.id = ?
  AND NOT EXISTS (SELECT 1 FROM garment_absences a WHERE a.garment_id = g.id)`;

export const wearSlot = `INSERT INTO draft_slots(category, garment_id) VALUES (?, ?)
  ON CONFLICT(category) DO UPDATE SET garment_id = excluded.garment_id`;
export const snapshotSlots = `INSERT INTO outfit_slots(outfit_id, category, garment_id)
  SELECT ?, category, garment_id FROM draft_slots`;
export const loadSlots = `INSERT INTO draft_slots(category, garment_id)
  SELECT category, garment_id FROM outfit_slots WHERE outfit_id = ?`;
