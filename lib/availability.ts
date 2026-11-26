import type { Category } from './garments';

import type { Slot } from './outfits';

export const statuses = ['Available', 'In wash', 'Away'] as const;
export type Status = typeof statuses[number];
type Blocker = {category: Category; status: Exclude<Status, 'Available'>};
export type PersonalLook = {id: number; name: string; blockers: Blocker[]; slots: Slot[]};

// A missing row means available, including garments imported by earlier releases.
export const availabilitySchema = `CREATE TABLE IF NOT EXISTS garment_absences (
  garment_id TEXT PRIMARY KEY NOT NULL REFERENCES garments(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('In wash', 'Away'))
)`;
export const markAbsent = `INSERT INTO garment_absences(garment_id, status) VALUES (?, ?)
  ON CONFLICT(garment_id) DO UPDATE SET status = excluded.status`;
export const markAvailable = 'DELETE FROM garment_absences WHERE garment_id = ?';
export const closetInventory = `SELECT g.id, g.category, coalesce(a.status, 'Available') AS status
  FROM garments g LEFT JOIN garment_absences a ON a.garment_id = g.id ORDER BY g.rowid DESC`;

export const lookAvailability = `SELECT o.id, o.name, s.category, s.garment_id, a.status FROM outfits o
  LEFT JOIN outfit_slots s ON s.outfit_id = o.id
  LEFT JOIN garment_absences a ON a.garment_id = s.garment_id
  ORDER BY o.id DESC, s.category`;
type LookRow = {id: number; name: string; category: Category | null; garment_id: string | null; status: Blocker['status'] | null};
export function groupLooks(rows: LookRow[]): PersonalLook[] {
  const looks = new Map<number, PersonalLook>();
  for (const {id, name, category, garment_id, status} of rows) {
    const look: PersonalLook = looks.get(id) ?? {id, name, blockers: [], slots: []};
    if (category && garment_id) look.slots.push({category, id: garment_id});
    if (category && status) look.blockers.push({category, status});
    looks.set(id, look);
  }
  return Array.from(looks.values());
}

export function blockerText(look: PersonalLook) {
  return look.blockers.map(b => b.category + ' · ' + b.status.toLowerCase()).join(', ');
}
export type { LookRow };
