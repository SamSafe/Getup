import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Collage, Photo } from '../components/Photo';
import { color, radius, space, type } from '../components/theme';
import { useToast } from '../components/Toast';
import { Button, Empty, Field, Page, ui } from '../components/ui';
import { listGarments, personalLooks, readLookSlots, saveAvailableLook } from '../lib/closet';
import { garmentLabel, type Garment } from '../lib/garments';

export default function Swap() {
  const lookId = Number(useLocalSearchParams<{lookId: string}>().lookId);
  const toast = useToast();
  const [original, setOriginal] = useState<Garment[] | null | undefined>(undefined);
  const [slots, setSlots] = useState<Garment[]>([]);
  const [choices, setChoices] = useState<Garment[]>([]);
  const [name, setName] = useState('');
  const load = useCallback(() => {
    try {
      const look = personalLooks().find(item => item.id === lookId)!;
      const ready = listGarments().filter(item => item.status === 'Available');
      const pieces = readLookSlots(look.id);
      setChoices(ready);
      setOriginal(pieces);
      setSlots(pieces.map(piece => piece.status === 'Available' ? piece
        : ready.find(item => item.category === piece.category) ?? piece));
      setName(look.name.replace(/ \(swap\)$/, '').slice(0, 72) + ' (swap)');
    } catch { setOriginal(null); }
  }, [lookId]);
  useEffect(load, [load]);
  if (original === undefined) return null;
  if (!original) return <Page tint={color.paper}><Empty icon="shuffle" title="This outfit could not be opened"
    text="Nothing has been changed."><Button label="Try again" onPress={load} /></Empty></Page>;
  const stuck = slots.filter(slot => slot.status !== 'Available');
  function save() {
    try {
      const id = saveAvailableLook(name, slots);
      router.replace({pathname: '/outfit/[id]', params: {id: String(id)}});
      toast('Saved as a new outfit');
    } catch { toast('Could not save. A piece may no longer be available.'); load(); }
  }
  return <Page tint={color.paper} footer={stuck.length
    ? <Button grow kind="primary" icon="plus" label="Add clothes" onPress={() =>
        router.push({pathname: '/add', params: {category: stuck[0].category}})} />
    : <Button grow kind="primary" label="Save as new outfit" onPress={save} />}>
    <View style={ui.card}><Collage slots={slots} height={300} /></View>
    {original.filter(item => item.status !== 'Available').map(item => {
      const options = choices.filter(choice => choice.category === item.category);
      return <View key={item.id} style={{gap: space.sm}}>
        <Text accessibilityRole="header" style={type.headline}>Instead of {garmentLabel(item)} ({item.status.toLowerCase()})</Text>
        {!options.length && <Text style={type.body}>Nothing else under {item.category} is available right now.</Text>}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap: space.sm}}>{options.map(option => {
          const selected = slots.some(slot => slot.id === option.id);
          return <Pressable key={option.id} accessibilityRole="button" accessibilityState={{selected}}
            accessibilityLabel={garmentLabel(option)}
            onPress={() => setSlots(previous => previous.map(slot => slot.category === item.category ? option : slot))}
            style={{width: 104, padding: 5, borderRadius: radius.card, backgroundColor: color.white, borderWidth: 3,
              borderColor: selected ? color.ink : color.white}}>
            <Photo item={option} style={{height: 104}} />
            <Text numberOfLines={1} style={[type.caption, {textAlign: 'center', paddingTop: 4}]}>{garmentLabel(option)}</Text>
          </Pressable>;
        })}</ScrollView>
      </View>;
    })}
    {!stuck.length && <Field label="Name" value={name} onChangeText={setName} hint="The original outfit stays as it is." />}
  </Page>;
}
