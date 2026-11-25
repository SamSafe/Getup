import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { DressingCanvas, tops, type Base, type Top } from '../components/DressingCanvas';
import { Button, ui } from '../components/ui';

export default function Dress() {
  const [top, setTop] = useState<Top>('shirt');
  const [base, setBase] = useState<Base>('Mannequin');
  return <ScrollView contentContainerStyle={ui.page}>
    <Text accessibilityRole="header" style={ui.title}>Sample wardrobe</Text>
    <View style={ui.canvas}><DressingCanvas top={top} base={base} /></View>
    <Text style={ui.heading}>Tops</Text>
    <View style={ui.row}>{(Object.keys(tops) as Top[]).map(id =>
      <Button key={id} label={tops[id]} selected={id === top} onPress={() => setTop(id)} />)}</View>
    <Text style={ui.heading}>Base</Text>
    <View style={ui.row}>{(['Mannequin', 'Silhouette'] as const).map(value =>
      <Button key={value} label={value} selected={value === base} onPress={() => setBase(value)} />)}</View>
  </ScrollView>;
}
