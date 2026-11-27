import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { PersonalCanvas } from '../components/PersonalCanvas';
import { Button, ui } from '../components/ui';
import { garmentUri, listGarments, personalLooks, readLookSlots, saveAvailableLook } from '../lib/closet';
import type { Category, Garment } from '../lib/garments';
import { useWardrobe } from '../lib/Wardrobe';

export default function Swap() {
  const {lookId} = useLocalSearchParams<{lookId: string}>();
  const {state} = useWardrobe();
  const [original, setOriginal] = useState<Garment[]>([]);
  const [slots, setSlots] = useState<Garment[]>([]);
  const [choices, setChoices] = useState<Garment[]>([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(() => {
    try {
      const look = personalLooks().find(item => item.id === Number(lookId));
      if (!look) throw new Error('Missing outfit');
      const pieces = readLookSlots(look.id);
      setChoices(listGarments().filter(item => item.status === 'Available'));
      setOriginal(pieces);
      setSlots(pieces);
      setName(look.name.slice(0, 68) + ' (alternate)');
      setError('');
    } catch { setOriginal([]); setSlots([]); setError('Could not open this outfit.'); }
  }, [lookId]);
  useEffect(load, [load]);
  function replace(category: Category, item: Garment) {
    setSlots(previous => previous.map(slot => slot.category === category ? item : slot));
  }
  function save() {
    try { saveAvailableLook(name, slots); }
    catch { setError('Could not save. Reload to check garment availability or try again.'); return; }
    router.dismissTo('/');
  }
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.page}>
    <Stack.Screen options={{headerTitle: 'Find replacements'}} />
    {error ? <View><Text accessibilityRole="alert">{error}</Text><Button label="Reload" onPress={load} /></View> : null}
    {original.length > 0 && <>
      <View style={ui.canvas}><PersonalCanvas base={state.base} slots={slots} /></View>
      {original.filter(item => item.status !== 'Available').map(({category, status}) => {
        const options = choices.filter(item => item.category === category);
        return <View key={category} style={{gap:8}}>
          <Text style={ui.heading}>{category} · {status.toLowerCase()}</Text>
          {options.length === 0 && <Text>No available replacements for {category.toLowerCase()}.</Text>}
          <View style={ui.row}>{options.map((item, index) => {
            const selected = slots.some(slot => slot.id === item.id);
            return <Pressable key={item.id} accessibilityRole="button" accessibilityState={{selected}}
              accessibilityLabel={category + ' replacement ' + (index + 1)}
              onPress={() => replace(category, item)} style={[ui.button, selected && ui.active]}>
              <Image source={{uri: garmentUri(item.id)}} resizeMode="contain" style={{width:64,height:72}} />
            </Pressable>;
          })}</View>
        </View>;
      })}
      {slots.every(slot => slot.status === 'Available') && <>
        <TextInput accessibilityLabel="New outfit name" value={name} onChangeText={setName} maxLength={80} style={ui.button} />
        <Button primary label="Save as new outfit" onPress={save} />
      </>}
    </>}
    <Button label="Back to saved outfits" onPress={() => router.dismissTo('/')} />
  </ScrollView>;
}
