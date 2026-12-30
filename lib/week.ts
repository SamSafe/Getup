import type { PersonalLook } from './availability';
import type { PersonalId, PlanId, Sample } from './sample';

export function dateKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function daysOfWeek(anchor: Date, offset = 0) {
  const fromMonday = (anchor.getDay() + 6) % 7;
  return Array.from({length: 7}, (_, index) => new Date(
    anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - fromMonday + offset * 7 + index, 12
  ));
}

export function assignDay(days: Record<string, PlanId>, day: string, outfit: PlanId | null) {
  const next = {...days};
  if (outfit === null) delete next[day];
  else next[day] = outfit;
  return next;
}

export const planId = (id: number): PersonalId => `personal:${id}`;

export function planDay(state: Sample, day: string, outfit: PlanId | null): Sample {
  const {[day]: _, ...worn} = state.worn ?? {};
  return {...state, days: assignDay(state.days, day, outfit), worn};
}

export function wearOn(state: Sample, day: string, outfit: PersonalId): Sample {
  return {...state, days: assignDay(state.days, day, outfit), worn: {...state.worn, [day]: outfit}};
}

export function forgetOutfit(state: Sample, outfit: PersonalId): Sample {
  const without = <T,>(record: Record<string, T>) =>
    Object.fromEntries(Object.entries(record).filter(([, id]) => id !== outfit));
  return {...state, days: without(state.days), worn: without(state.worn ?? {})};
}

export function lastWorn(state: Sample, outfit: PersonalId) {
  return Object.keys(state.worn ?? {}).filter(day => state.worn![day] === outfit).sort().at(-1);
}

// Ready outfits, longest unworn first, so suggestions rotate through the wardrobe.
export function suggestions(state: Sample, looks: PersonalLook[]) {
  const worn = (look: PersonalLook) => lastWorn(state, planId(look.id)) ?? '';
  return looks.filter(look => look.slots.length && !look.blockers.length)
    .sort((a, b) => worn(a).localeCompare(worn(b)));
}

export function dayName(key: string, options: Intl.DateTimeFormatOptions = {weekday: 'long'}) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12).toLocaleDateString(undefined, options);
}
