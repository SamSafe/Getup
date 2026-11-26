import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { PersonalCanvas } from '../components/PersonalCanvas';
import { Button, ui } from '../components/ui';
import { openPersonalLook, personalLooks, readDraft, removeSlot, savePersonalLook } from '../lib/closet';
import type { Slot } from '../lib/outfits';
import type { PersonalLook } from '../lib/availability';
import { useWardrobe } from '../lib/Wardrobe';

export default function Dress() {
  const {state, update} = useWardrobe();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [looks, setLooks] = useState<PersonalLook[]>([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const refresh = useCallback(() => {
    try {
      setSlots(readDraft());
      setLooks(personalLooks());
      setError('');
    } catch { setError('Could not open your outfits. Try again.'); }
  }, []);
  useFocusEffect(refresh);
  function apply(action: () => void) {
    try { action(); refresh(); }
    catch { setError('Could not update this outfit. Try again.'); }
  }
  return <ScrollView contentContainerStyle={ui.page}>
    <Text accessibilityRole="header" style={ui.title}>Dress</Text>
    <View style={ui.row}>
      <Button label="My closet" onPress={() => router.push('/closet')} />
      <Button label="Plan the week" onPress={() => router.push('/week')} />
    </View>
    {error && <View><Text accessibilityRole="alert">{error}</Text><Button label="Retry" onPress={refresh} /></View>}
    <View style={ui.canvas}><PersonalCanvas base={state.base} slots={slots} /></View>
    <View style={ui.row}>{(['Mannequin','Silhouette'] as const).map(base =>
      <Button key={base} label={base} selected={state.base === base}
        onPress={() => update(s => ({...s, base}))} />)}</View>
    {slots.length === 0 ? <Text>Choose a garment from My closet to start an outfit.</Text> : <>
      <View style={ui.row}>{slots.map(slot => <Button key={slot.category} label={'Remove ' + slot.category}
        onPress={() => apply(() => removeSlot(slot.category))} />)}</View>
      <TextInput accessibilityLabel="Outfit name" placeholder="My outfit" value={name}
        onChangeText={setName} maxLength={80} style={ui.button} />
      <Button label="Save outfit" onPress={() => apply(() => { savePersonalLook(name); setName(''); })} />
    </>}
    {looks.length > 0 && <Text style={ui.heading}>Saved outfits</Text>}
    {looks.map(look => <Button key={look.id} label={look.name} onPress={() => apply(() => openPersonalLook(look.id))} />)}
    <Button label="Try sample wardrobe" onPress={() => router.push('/sample')} />
  </ScrollView>;
}
