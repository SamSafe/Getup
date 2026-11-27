import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { View, Text } from 'react-native';
import { read, write } from './storage';
import { initial, restore, type Sample } from './sample';
import { Button, ui } from '../components/ui';

type Wardrobe = { available: boolean; retry: () => void; state: Sample; update: (change: (current: Sample) => Sample) => boolean };
const Context = createContext<Wardrobe | null>(null);

export function WardrobeProvider({children}: {children: ReactNode}) {
  const [state, setState] = useState<Sample | null>(null);
  const current = useRef<Sample | null>(null);
  const [error, setError] = useState('');
  function load() {
    try {
      current.current = restore(read());
      setState(current.current);
      setError('');
    } catch {
      current.current = null;
      setState(initial());
      setError('The weekly plan and settings could not be opened.');
    }
  }
  useEffect(load, []);
  function update(change: (value: Sample) => Sample) {
    if (!current.current) return false;
    const next = change(current.current);
    try { write(JSON.stringify(next)); }
    catch { setError('Could not save this change. Try again.'); return false; }
    current.current = next;
    setState(next);
    setError('');
    return true;
  }
  if (!state) return <View style={ui.page}><Text>{error || 'Opening wardrobe…'}</Text>
    {error ? <Button label="Retry" onPress={load} /> : null}</View>;
  return <Context.Provider value={{state, update, available: current.current !== null, retry: load}}>
    {error && current.current ? <Text accessibilityRole="alert">{error}</Text> : null}{children}
  </Context.Provider>;
}
export function useWardrobe() {
  const value = useContext(Context);
  if (!value) throw new Error('Wardrobe provider is missing');
  return value;
}
