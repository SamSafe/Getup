// The planner record. It keeps the sample looks of earlier releases so their planned days still open.
const tops = ['shirt', 'tee'];
export type Look = { id: number; name: string; top: string };
export type PersonalId = `personal:${number}`;
export type PlanId = number | PersonalId;
export type Sample = { version: 2; top: string; base: string; looks: Look[]; days: Record<string, PlanId>;
  worn?: Record<string, PersonalId> };

export function initial(): Sample {
  return { version: 2, top: 'shirt', base: 'Mannequin', looks: [], days: {} };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const isDay = (key: string) => /^\d{4}-\d{2}-\d{2}$/.test(key);
const isPersonal = (id: unknown) => typeof id === 'string' && /^personal:[1-9]\d*$/.test(id);
const isLook = (look: any, index: number) => look?.id === index + 1 &&
  typeof look.name === 'string' && tops.includes(look.top);
const isPlan = (key: string, id: unknown, looks: Look[]) => isDay(key) &&
  (isPersonal(id) || (typeof id === 'number' && looks[id - 1]?.id === id));

export function restore(raw: string | null): Sample {
  if (raw === null) return initial();
  const state = JSON.parse(raw);
  if ((state?.version !== 1 && state?.version !== 2) || !tops.includes(state.top) ||
      !['Mannequin', 'Silhouette'].includes(state.base) ||
      !Array.isArray(state.looks) || !state.looks.every(isLook) ||
      !isRecord(state.days) || !Object.entries(state.days).every(([key, id]) => isPlan(key, id, state.looks) &&
        (state.version === 2 || typeof id === 'number')) ||
      (state.worn !== undefined && !(isRecord(state.worn) &&
        Object.entries(state.worn).every(([key, id]) => isDay(key) && isPersonal(id))))) {
    throw new Error('Unreadable planner');
  }
  return {...state, version: 2};
}

// Keeps every planned day that still makes sense from a record restore() rejects.
export function salvage(raw: string): Sample {
  let state: any;
  try { state = JSON.parse(raw); } catch { return initial(); }
  const looks: Look[] = Array.isArray(state?.looks) && state.looks.every(isLook) ? state.looks : [];
  const keep = (value: unknown, valid: (key: string, id: unknown) => boolean) =>
    Object.fromEntries(Object.entries(isRecord(value) ? value : {}).filter(([key, id]) => valid(key, id)));
  return {...initial(), looks,
    days: keep(state?.days, (key, id) => isPlan(key, id, looks)) as Sample['days'],
    worn: keep(state?.worn, (key, id) => isDay(key) && isPersonal(id)) as Sample['worn']};
}
