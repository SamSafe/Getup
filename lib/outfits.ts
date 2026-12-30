import type { Category, Garment } from './garments';

export type Slot = {category: Category; id: string};

// Head to toe, for showing an outfit.
export const bodyOrder: Category[] = ['Headwear', 'Outerwear', 'Dresses', 'Tops', 'Bottoms', 'Shoes', 'Accessories'];
export function headToToe<T extends {category: Category}>(slots: T[]) {
  return [...slots].sort((a, b) => bodyOrder.indexOf(a.category) - bodyOrder.indexOf(b.category));
}

// A dress stands in for a top and bottoms, so an outfit never holds both.
export function replacedBy(category: Category): Category[] {
  if (category === 'Dresses') return ['Dresses', 'Tops', 'Bottoms'];
  if (category === 'Tops' || category === 'Bottoms') return [category, 'Dresses'];
  return [category];
}

// Picks new main pieces and leaves layers, hats and accessories as they are.
export function shuffleOutfit(items: Garment[], slots: Slot[], dress: boolean, random = Math.random): Slot[] {
  const mixed: Category[] = dress ? ['Dresses', 'Shoes'] : ['Tops', 'Bottoms', 'Shoes'];
  const picks = mixed.flatMap(category => {
    const options = items.filter(item => item.category === category && item.status === 'Available');
    const pick = options[Math.floor(random() * options.length)];
    return pick ? [{category, id: pick.id}] : [];
  });
  const replaced = new Set(mixed.flatMap(replacedBy));
  return [...picks, ...slots.filter(slot => !replaced.has(slot.category))];
}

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
