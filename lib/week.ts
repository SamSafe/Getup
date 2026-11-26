import type { PlanId } from './sample';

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
