import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { GarmentTray } from '../components/GarmentTray';
import type { Garment } from '../lib/garments';
import { PersonalCanvas } from '../components/PersonalCanvas';
import { OutfitButton } from '../components/OutfitButton';
import { Button, ui } from '../components/ui';
import { listGarments, wearGarment, openPersonalLook, personalLooks, readDraft, removeSlot, savePersonalLook } from '../lib/closet';
import { samePieces, type Slot } from '../lib/outfits';
import { blockerText, type PersonalLook } from '../lib/availability';
import { useWardrobe } from '../lib/Wardrobe';

export default function Dress() {
  const {state, update, available, retry} = useWardrobe();
  const [items, setItems] = useState<Garment[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [looks, setLooks] = useState<PersonalLook[]>([]);
  const [readyOnly, setReadyOnly] = useState(true);
  const visible = readyOnly ? looks.filter(look => !look.blockers.length) : looks;
  const [name, setName] = useState('');
  const [lastSaved, setLastSaved] = useState<number | null>(null);
  const saved = looks.find(look => look.id === lastSaved && samePieces(look.slots, slots));
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const refresh = useCallback(() => {
    try {
      setItems(listGarments());
      setSlots(readDraft());
      setLooks(personalLooks());
      setLoaded(true);
      setError('');
    } catch {
      setLoaded(false);
      setError('Could not open your outfits. Try again.');
    }
  }, []);
  useFocusEffect(refresh);
  function apply(action: () => void) {
    try { action(); refresh(); }
    catch { setError('Could not update this outfit. Try again.'); }
  }
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.page}>
    <Text accessibilityRole="header" style={ui.title}>Dress</Text>
    <View style={ui.row}>
      <Button label="My closet" onPress={() => router.push('/closet')} />
      <Button label="Plan the week" onPress={() => router.push('/week')} />
    </View>
    {error && <View><Text accessibilityRole="alert">{error}</Text><Button label="Retry" onPress={refresh} /></View>}
    {!available && <View><Text>Your personal wardrobe is open. Settings and planning are unavailable.</Text>
      <Button label="Retry settings" onPress={retry} /></View>}
    {loaded && <>
    <View style={ui.canvas}><PersonalCanvas base={state.base} slots={slots} /></View>
    {available && <View style={ui.row}>{(['Mannequin','Silhouette'] as const).map(base =>
      <Button key={base} label={base} selected={state.base === base}
        onPress={() => update(s => ({...s, base}))} />)}</View>}
    <GarmentTray items={items} slots={slots} onWear={item => {
      try {
        wearGarment(item);
        setSlots(readDraft());
        setError('');
      } catch { setError('Could not wear this piece. Try again.'); }
    }} />
    {slots.length > 0 && <>
      <View style={ui.row}>{slots.map(slot => <Button key={slot.category} label={'Remove ' + slot.category}
        onPress={() => apply(() => removeSlot(slot.category))} />)}</View>
      <TextInput accessibilityLabel="Outfit name" placeholder="My outfit" value={name}
        onChangeText={setName} maxLength={80} style={ui.button} />
      <Button primary label="Save outfit" onPress={() => apply(() => { setLastSaved(savePersonalLook(name)); setName(''); })} />
    </>}
    {saved && available && <Button label={'Plan a day for ' + saved.name} onPress={() => router.push({
      pathname: '/week', params: {outfit: 'personal:' + saved.id}
    })} />}
    {looks.length > 0 && <>
      <Text style={ui.heading}>Saved outfits</Text>
      <View style={ui.row}>
        <Button label="Ready now" selected={readyOnly} onPress={() => setReadyOnly(true)} />
        <Button label="All saved" selected={!readyOnly} onPress={() => setReadyOnly(false)} />
      </View>
      {visible.length === 0 && <Text>None ready right now. Open All saved to see which pieces are missing.</Text>}
    </>}
    {visible.map(look => <View key={look.id}>
      <OutfitButton base={state.base} preview={look} label={look.name} onPress={() => apply(() => openPersonalLook(look.id))} />
      {look.blockers.length > 0 && <>
        <Text>{blockerText(look)}</Text>
        <Button label="Find replacements" onPress={() => router.push({
          pathname: '/swap', params: {lookId: String(look.id)}
        })} />
      </>}
    </View>)}
    </>}
    {(!loaded || items.length > 0) && <Button label="Try sample wardrobe" onPress={() => router.push('/sample')} />}
  </ScrollView>;
}
