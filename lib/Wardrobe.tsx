import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { useToast } from '../components/Toast';
import { keepUnreadable, read, write } from './storage';
import { initial, restore, salvage, type Sample } from './sample';

type Wardrobe = {
  available: boolean; retry: () => void; repair: () => void; state: Sample;
  update: (change: (current: Sample) => Sample) => boolean
};
const Context = createContext<Wardrobe | null>(null);

function load() {
  try { return restore(read()); } catch { return null; }
}

// Holds the planner. When its record can't be read, clothes and outfits still work and nothing overwrites it.
export function WardrobeProvider({children}: {children: ReactNode}) {
  const toast = useToast();
  const [state, setState] = useState(load);
  const current = useRef(state);
  function accept(next: Sample | null) {
    current.current = next;
    setState(next);
  }
  function update(change: (value: Sample) => Sample) {
    if (!current.current) {
      toast('Repair your planner first. Open the Week tab.');
      return false;
    }
    const next = change(current.current);
    try { write(JSON.stringify(next)); }
    catch { toast('Could not save this change. Check free space and try again.'); return false; }
    accept(next);
    return true;
  }
  function repair() {
    try {
      const raw = read() ?? '';
      const repaired = salvage(raw);
      keepUnreadable(raw);
      write(JSON.stringify(repaired));
      accept(repaired);
      const kept = Object.keys(repaired.days).length;
      toast(kept ? `Planner repaired. ${kept} planned ${kept === 1 ? 'day' : 'days'} kept.` : 'Planner repaired. It is empty now.');
    } catch { toast('Could not repair the planner. Check free space and try again.'); }
  }
  return <Context.Provider value={{state: state ?? initial(), update, repair, available: state !== null, retry: () => accept(load())}}>
    {children}
  </Context.Provider>;
}
export function useWardrobe() {
  const value = useContext(Context);
  if (!value) throw new Error('Wardrobe provider is missing');
  return value;
}
