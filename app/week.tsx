import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, ui } from '../components/ui';
import { useWardrobe } from '../lib/Wardrobe';
import { assignDay, dateKey, daysOfWeek } from '../lib/week';

export default function Week() {
  const {state, update} = useWardrobe();
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const days = daysOfWeek(new Date(), offset);
  function navigate(value: number) {
    setSelected(null);
    setOffset(value);
  }
  function assign(day: string, id: number | null) {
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
    {state.looks.length === 0 && <View style={{gap:8}}>
      <Text>Save your first outfit to plan a day.</Text>
      <Button label="Open wardrobe" onPress={() => router.replace('/')} />
    </View>}
    {days.map(date => {
      const key = dateKey(date);
      const label = date.toLocaleDateString(undefined, {weekday:'long', month:'short', day:'numeric'});
      const look = state.looks.find(item => item.id === state.days[key]);
      return <View key={key} style={{gap:8}}>
        <Text style={ui.heading}>{label}</Text>
        {state.looks.length ? <Button label={look?.name ?? 'Choose outfit'} selected={selected === key}
          onPress={() => setSelected(selected === key ? null : key)} /> : <Text>Unplanned</Text>}
        {selected === key && <View style={ui.row}>
          {state.looks.map(item => <Button key={item.id} label={item.name}
            selected={item.id === look?.id} onPress={() => assign(key,item.id)} />)}
          {look && <Button label="Clear day" onPress={() => assign(key,null)} />}
          <Button label="Cancel" onPress={() => setSelected(null)} />
        </View>}
      </View>;
    })}
  </ScrollView>;
}
