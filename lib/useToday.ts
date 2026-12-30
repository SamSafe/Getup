import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { dateKey } from './week';

// The app can stay open overnight, so check the date whenever it comes back into view.
export function useToday() {
  const [today, setToday] = useState(() => dateKey(new Date()));
  const check = useCallback(() => setToday(dateKey(new Date())), []);
  useFocusEffect(check);
  useEffect(() => {
    const listener = AppState.addEventListener('change', check);
    return () => listener.remove();
  }, [check]);
  return today;
}
