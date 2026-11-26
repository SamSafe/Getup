import type { Category } from './garments';

export const statuses = ['Available', 'In wash', 'Away'] as const;
export type Status = typeof statuses[number];
type Blocker = {category: Category; status: Exclude<Status, 'Available'>};
export type PersonalLook = {id: number; name: string; blockers: Blocker[]};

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

export const lookAvailability = `SELECT o.id, o.name, b.category, b.status FROM outfits o
  LEFT JOIN (SELECT s.outfit_id, s.category, a.status FROM outfit_slots s
    JOIN garment_absences a ON a.garment_id = s.garment_id) b ON b.outfit_id = o.id
  ORDER BY o.id DESC, b.category`;
type LookRow = {id: number; name: string; category: Category | null; status: Blocker['status'] | null};
export function groupLooks(rows: LookRow[]): PersonalLook[] {
  const looks = new Map<number, PersonalLook>();
  for (const {id, name, category, status} of rows) {
    const look = looks.get(id) ?? {id, name, blockers: [] as Blocker[]};
    if (category && status) look.blockers.push({category, status});
    looks.set(id, look);
  }
  return Array.from(looks.values());
}

export function blockerText(look: PersonalLook) {
  return look.blockers.map(b => b.category + ' · ' + b.status.toLowerCase()).join(', ');
}
export type { LookRow };
