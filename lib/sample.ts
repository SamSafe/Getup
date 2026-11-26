export const tops = { shirt: 'Clay shirt', tee: 'Forest tee' } as const;
export type Top = keyof typeof tops;
export type Base = 'Mannequin' | 'Silhouette';
export type Look = { id: number; name: string; top: Top };
export type PlanId = number | `personal:${number}`;
export type Sample = { version: 2; top: Top; base: Base; looks: Look[]; days: Record<string, PlanId> };

export function initial(): Sample {
  return { version: 2, top: 'shirt', base: 'Mannequin', looks: [], days: {} };
}

export function saveLook(state: Sample, name: string): Sample {
  const look = { id: state.looks.length + 1, name: name.trim() || tops[state.top], top: state.top };
  return { ...state, looks: [...state.looks, look] };
}

function isTop(value: unknown): value is Top {
  return value === 'shirt' || value === 'tee';
}

export function restore(raw: string | null): Sample {
  if (raw === null) return initial();
  const state = JSON.parse(raw);
  if ((state?.version !== 1 && state?.version !== 2) || !isTop(state.top) ||
      !['Mannequin', 'Silhouette'].includes(state.base) || !Array.isArray(state.looks) ||
      !state.looks.every((look: Look, i: number) => look?.id === i + 1 &&
        typeof look.name === 'string' && isTop(look.top)) ||
      !state.days || typeof state.days !== 'object' || Array.isArray(state.days) ||
      !Object.entries(state.days).every(([key,id]) => /^\d{4}-\d{2}-\d{2}$/.test(key) &&
        ((typeof id === 'number' && state.looks[id-1]?.id === id) ||
         (state.version === 2 && typeof id === 'string' && /^personal:[1-9]\d*$/.test(id))))) {
    throw new Error('Unreadable sample wardrobe');
  }
  return {...state, version: 2};
}
