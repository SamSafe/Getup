import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { DressingCanvas } from '../components/DressingCanvas';
import { OutfitButton } from '../components/OutfitButton';
import { Button, ui } from '../components/ui';

import { saveLook, tops, type Top } from '../lib/sample';
import { useWardrobe } from '../lib/Wardrobe';

export default function Dress() {
  const {state, update, available, retry} = useWardrobe();
  const {top, base, looks} = state;
  const [name, setName] = useState('');
  if (!available) return <View style={ui.page}><Text accessibilityRole="alert">Your saved settings and plan could not be opened.</Text>
    <Button label="Retry loading" onPress={retry} /><Button label="Open personal wardrobe" onPress={() => router.dismissTo('/')} /></View>;
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.page}>
    <Text accessibilityRole="header" style={ui.title}>Sample wardrobe</Text>
    <Button label="My closet" onPress={() => router.push('/closet')} />
    <Button label="Plan the week" onPress={() => router.push('/week')} />
    <View style={ui.canvas}><DressingCanvas top={top} base={base} /></View>
    <Text style={ui.heading}>Tops</Text>
    <View style={ui.row}>{(Object.keys(tops) as Top[]).map(id =>
      <Button key={id} label={tops[id]} selected={id === top} onPress={() => update(s => ({...s, top: id}))} />)}</View>
    <Text style={ui.heading}>Base</Text>
    <View style={ui.row}>{(['Mannequin', 'Silhouette'] as const).map(value =>
      <Button key={value} label={value} selected={value === base} onPress={() => update(s => ({...s, base: value}))} />)}</View>
    <Text style={ui.heading}>Save this look</Text>
    <TextInput accessibilityLabel="Outfit name" placeholder={tops[top]} value={name} maxLength={80}
      onChangeText={setName} style={ui.button} />
    <Button primary label="Save outfit" onPress={() => { if (update(s => saveLook(s, name))) setName(''); }} />
    {looks.length > 0 && <Text style={ui.heading}>Saved outfits</Text>}
    {looks.map(look => <OutfitButton key={look.id} base={base} preview={look} label={look.name}
      onPress={() => update(s => ({...s, top: look.top}))} />)}
  </ScrollView>;
}
