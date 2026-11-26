export const categories = ['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Headwear', 'Accessories'] as const;
export type Category = typeof categories[number];
export type Garment = { id: string; category: Category; status: import('./availability').Status };

export function closetCategory(value: unknown): Category | 'All' {
  return categories.find(category => category === value) ?? 'All';
}

export function wearableGarments(items: Garment[], filter: Category | 'All') {
  return items.filter(item => item.status === 'Available' && (filter === 'All' || item.category === filter));
}

export const createCloset = `CREATE TABLE IF NOT EXISTS garments (
  id TEXT PRIMARY KEY NOT NULL,
  category TEXT NOT NULL CHECK (category IN (${categories.map(c => `'${c}'`).join(', ')}))
)`;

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
