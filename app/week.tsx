import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, ui } from '../components/ui';
import { useWardrobe } from '../lib/Wardrobe';
import { assignDay, dateKey, daysOfWeek } from '../lib/week';

import { personalLooks } from '../lib/closet';
import { blockerText, type PersonalLook } from '../lib/availability';
import type { PlanId } from '../lib/sample';

export default function Week() {
  const {state, update} = useWardrobe();
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [personal, setPersonal] = useState<PersonalLook[]>([]);
  const [loadError, setLoadError] = useState(false);
  const refresh = useCallback(() => {
    try { setPersonal(personalLooks()); setLoadError(false); }
    catch { setPersonal([]); setLoadError(true); }
  }, []);
  useFocusEffect(refresh);
  const today = dateKey(new Date());
  const choices: {id: PlanId; name: string; blockers?: string}[] = [
    ...personal.map(look => ({id: `personal:${look.id}` as const, name: look.name, blockers: blockerText(look)})),
    ...state.looks.map(look => ({id: look.id, name: look.name + ' (sample)'}))
  ];
  const days = daysOfWeek(new Date(), offset);
  function navigate(value: number) {
    setSelected(null);
    setOffset(value);
  }
  function assign(day: string, id: PlanId | null) {
    if (update(s => ({...s, days: assignDay(s.days, day, id)}))) setSelected(null);
  }
  return <ScrollView contentContainerStyle={ui.page}>
    <Stack.Screen options={{title:'Week planner', headerTitle:'Week planner'}} />
    <Text accessibilityRole="header" style={ui.title}>Week of {days[0].toLocaleDateString(undefined,
      {month:'short',day:'numeric',year:'numeric'})}</Text>
    <View style={ui.row}>
      <Button label="Previous" onPress={() => navigate(offset - 1)} />
      <Button label="This week" onPress={() => navigate(0)} />
      <Button label="Next" onPress={() => navigate(offset + 1)} />
    </View>
    {loadError && <View><Text>Could not load personal outfits.</Text><Button label="Retry" onPress={refresh} /></View>}
    {!loadError && choices.length === 0 && <View style={{gap:8}}>
      <Text>Save your first outfit to plan a day.</Text>
      <Button label="Open wardrobe" onPress={() => router.replace('/')} />
    </View>}
    {days.map(date => {
      const key = dateKey(date);
      const label = date.toLocaleDateString(undefined, {weekday:'long', month:'short', day:'numeric'});
      const look = choices.find(item => item.id === state.days[key]);
      return <View key={key} style={{gap:8}}>
        <Text style={ui.heading}>{label}</Text>
        {choices.length || state.days[key] ? <Button label={look?.name ?? (state.days[key] ? 'Outfit unavailable' : 'Choose outfit')} selected={selected === key}
          onPress={() => setSelected(selected === key ? null : key)} /> : <Text>Unplanned</Text>}
        {key >= today && look?.blockers ? <Text>Currently unavailable: {look.blockers}</Text> : null}
        {selected === key && <View style={ui.row}>
          {choices.map(item => <Button key={item.id} label={key >= today && item.blockers ? item.name + ' (' + item.blockers + ')' : item.name}
            selected={item.id === look?.id} onPress={() => assign(key,item.id)} />)}
          {state.days[key] != null && <Button label="Clear day" onPress={() => assign(key,null)} />}
          <Button label="Cancel" onPress={() => setSelected(null)} />
        </View>}
      </View>;
    })}
  </ScrollView>;
}
