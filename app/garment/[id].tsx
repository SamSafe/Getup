import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Photo } from '../../components/Photo';
import { color, space, type } from '../../components/theme';
import { useToast } from '../../components/Toast';
import { Button, Chip, Empty, Field, Page, Segments, ui } from '../../components/ui';
import { statuses, type Status } from '../../lib/availability';
import { changeCategory, deleteGarment, listGarments, outfitsUsing, renameGarment, setGarmentStatuses, wearGarment } from '../../lib/closet';
import { categories, garmentLabel, type Category, type Garment } from '../../lib/garments';

export default function GarmentDetails() {
  const {id} = useLocalSearchParams<{id: string}>();
  const toast = useToast();
  const [item, setItem] = useState<Garment | null | undefined>(undefined);
  const [name, setName] = useState('');
  const [outfits, setOutfits] = useState<string[]>([]);
  const refresh = useCallback(() => {
    try {
      const found = listGarments().find(garment => garment.id === id) ?? null;
      setItem(found);
      setName(found?.name ?? '');
      setOutfits(outfitsUsing(id));
    } catch { setItem(null); }
  }, [id]);
  useFocusEffect(refresh);
  if (item === undefined) return null;
  if (!item) return <Page tint={color.paper}><Empty icon="hanger" title="This garment could not be opened"
    text="It may have been deleted."><Button label="Try again" onPress={refresh} /></Empty></Page>;
  const label = garmentLabel({...item, name});

  function attempt(action: () => void, failure: string) {
    try { action(); return true; } catch { toast(failure); return false; }
  }
  function setStatus(status: Status, undo?: Status) {
    if (status === undo) return;
    if (!attempt(() => setGarmentStatuses([{id, status}]), 'Could not change this garment. Try again.')) return;
    refresh();
    if (undo) toast(status === 'Available' ? `${label} is back in your closet` : `${label} · ${status.toLowerCase()}`,
      {label: 'Undo', onPress: () => setStatus(undo)});
  }
  function setCategory(category: Category) {
    if (category === item!.category) return;
    attempt(() => {
      const clashes = changeCategory(id, category);
      if (clashes.length) Alert.alert('This would clash in a saved outfit',
        `${clashes.join(', ')} already ${clashes.length === 1 ? 'has' : 'have'} a piece in that place. Delete ${clashes.length === 1 ? 'that outfit' : 'those outfits'} first.`);
      refresh();
    }, 'Could not change the type. Try again.');
  }
  function remove() {
    if (outfits.length) {
      Alert.alert(`${label} is in ${outfits.length === 1 ? 'an outfit' : outfits.length + ' outfits'}`,
        `Delete ${outfits.join(', ')} first, then delete this garment.`);
      return;
    }
    Alert.alert(`Delete ${label}?`, "This removes the garment and Getup's copy of its photo. This can't be undone.", [
      {text: 'Keep it', style: 'cancel'},
      {text: 'Delete garment', style: 'destructive', onPress: () => {
        if (attempt(() => deleteGarment(id), 'Could not delete this garment. Try again.')) {
          router.back();
          toast(`${label} deleted`);
        }
      }},
    ]);
  }
  return <Page tint={color.paper} footer={item.status === 'Available' && <Button grow kind="primary" icon="hanger" label="Mix with this"
    onPress={() => { if (attempt(() => wearGarment(item), 'Could not add this to your mix. Try again.')) router.dismissTo('/dress'); }} />}>
    <View style={ui.card}><Photo item={item} style={{height: 300}} />
      <Button kind="plain" icon="camera" label="Replace photo" onPress={() => router.push({pathname: '/add', params: {repair: id}})} /></View>
    <Segments options={statuses} value={item.status} onChange={status => setStatus(status, item.status)} />
    <Field label="Name" placeholder="Navy shirt" value={name} hint="Optional. Helps when something is in the wash."
      onChangeText={value => { setName(value); attempt(() => renameGarment(id, value), 'Could not rename this garment. Try again.'); }} />
    <View style={{gap: space.sm}}>
      <Text accessibilityRole="header" style={type.headline}>Type</Text>
      <View style={ui.row}>{categories.map(category => <Chip key={category} label={category} selected={category === item.category}
        onPress={() => setCategory(category)} />)}</View>
    </View>
    {outfits.length > 0 && <Text style={type.body}>In {outfits.join(', ')}</Text>}
    <Button kind="danger" label="Delete garment" onPress={remove} />
  </Page>;
}
