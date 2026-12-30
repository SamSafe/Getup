import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Carousel } from '../../components/Carousel';
import { Photo } from '../../components/Photo';
import { color, space, type } from '../../components/theme';
import { useToast } from '../../components/Toast';
import { Button, Chip, Empty, IconButton, Notice, Segments, Title, ui } from '../../components/ui';
import { blockerText, type PersonalLook } from '../../lib/availability';
import { listGarments, personalLooks, readDraft, removeSlot, replaceDraft, savePersonalLook, wearGarment } from '../../lib/closet';
import { garmentLabel, type Category, type Garment } from '../../lib/garments';
import { bodyOrder, samePieces, shuffleOutfit, type Slot } from '../../lib/outfits';

const extras: Category[] = ['Outerwear', 'Headwear', 'Accessories'];
const extraNames: Partial<Record<Category, string>> = {Outerwear: 'Layer', Headwear: 'Hat', Accessories: 'Accessory'};
const heights: Partial<Record<Category, number>> = {Tops: 152, Bottoms: 152, Dresses: 312, Outerwear: 152};

export default function Dress() {
  const insets = useSafeAreaInsets();
  const compact = useWindowDimensions().height < 760 ? 0.84 : 1;
  const toast = useToast();
  // Changes when another screen restores the draft while this one is already open.
  const {restored} = useLocalSearchParams<{restored?: string}>();
  const [items, setItems] = useState<Garment[] | null | undefined>(undefined);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [looks, setLooks] = useState<PersonalLook[]>([]);
  const [dress, setDress] = useState(false);
  const refresh = useCallback(() => {
    try {
      const garments = listGarments();
      let draft = readDraft();
      if (!draft.length) {
        draft = shuffleOutfit(garments, [], false);
        if (draft.length) replaceDraft(draft);
      }
      setItems(garments);
      setSlots(draft);
      setLooks(personalLooks());
      if (draft.some(slot => slot.category === 'Dresses')) setDress(true);
      else if (draft.some(slot => slot.category === 'Tops' || slot.category === 'Bottoms')) setDress(false);
    } catch { setItems(null); }
  }, [restored]);
  useFocusEffect(refresh);

  function change(action: () => void) {
    try { action(); setSlots(readDraft()); }
    catch { toast('Could not change this outfit. Try again.'); }
  }
  const add = (category?: Category) => router.push({pathname: '/add', params: category ? {category} : {}});

  const header = <View style={{paddingHorizontal: space.lg, paddingTop: insets.top + space.lg, gap: space.md,
    width: '100%', maxWidth: 600, alignSelf: 'center'}}>
    <Title actions={items && items.length > 0 && <>
      <IconButton icon="closet" label="My closet" onPress={() => router.push('/closet')} />
      <IconButton icon="plus" label="Add clothes" onPress={() => add()} /></>}>Mix it up</Title>
    {items?.some(item => item.category === 'Dresses') && <Segments options={['Separates', 'Dress'] as const}
      value={dress ? 'Dress' : 'Separates'} onChange={value => {
        setDress(value === 'Dress');
        change(() => replaceDraft(shuffleOutfit(items, slots, value === 'Dress')));
      }} />}
  </View>;
  if (!items?.length) return <View style={{flex: 1, backgroundColor: color.sun}}>{header}<View style={{padding: space.lg}}>
    {items === undefined ? null : items ? <Empty icon="camera" title="Your closet is empty" text="Add a few pieces, then swipe each row until they match.">
      <Button kind="primary" label="Add clothes" onPress={() => add()} />
      <Button kind="plain" label="Try sample clothes" onPress={() => router.push('/sample')} />
    </Empty> : <Notice action={<Button kind="primary" label="Try again" onPress={refresh} />}>Your clothes could not be opened.</Notice>}
  </View></View>;

  const wearing = items.filter(item => slots.some(slot => slot.id === item.id));
  const missing = wearing.filter(item => item.status !== 'Available');
  const saved = looks.find(look => samePieces(look.slots, slots));
  const rows = bodyOrder.filter(category => category === 'Dresses' ? dress
    : category === 'Tops' || category === 'Bottoms' ? !dress
    : category === 'Shoes' || slots.some(slot => slot.category === category));
  // A layer, hat or accessory gets a row once one is worn.
  const unworn = extras.flatMap(category => slots.some(slot => slot.category === category) ? []
    : items.find(item => item.category === category && item.status === 'Available') ?? []);
  function save() {
    try {
      const id = savePersonalLook();
      setLooks(personalLooks());
      toast(`Saved as Outfit ${id}`, {label: 'Name it',
        onPress: () => router.push({pathname: '/outfit/[id]', params: {id: String(id)}})});
    } catch { toast('Could not save this outfit. Try again.'); }
  }
  return <View style={{flex: 1, backgroundColor: color.sun}}>
    {header}
    {missing.length > 0 && <Text accessibilityRole="alert" style={[type.body, {fontWeight: '600', textAlign: 'center',
      paddingHorizontal: space.lg, paddingTop: space.md}]}>Not ready to wear: {blockerText(missing)}</Text>}
    <ScrollView contentContainerStyle={{gap: space.sm, paddingVertical: space.md, flexGrow: 1, justifyContent: 'center'}}>
      {rows.map(category => <Carousel key={category} title={category} height={(heights[category] ?? 118) * compact}
        selected={slots.find(slot => slot.category === category)?.id ?? null}
        choices={items.filter(item => item.category === category &&
          (item.status === 'Available' || wearing.includes(item))).map(item => ({
          id: item.id, label: garmentLabel(item), badge: item.status === 'Available' ? undefined : item.status.toLowerCase(),
          content: <Photo item={item} style={{flex: 1}} />}))}
        onSelect={id => change(() => id ? wearGarment({category, id}) : removeSlot(category))}
        onOpen={id => router.push({pathname: '/garment/[id]', params: {id}})} onAdd={() => add(category)} />)}
      {unworn.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flexGrow: 0}}
        contentContainerStyle={{gap: space.sm, flexGrow: 1, justifyContent: 'center', paddingHorizontal: space.lg}}>{unworn.map(item =>
        <Chip key={item.category} label={'+ ' + extraNames[item.category]} selected={false}
          onPress={() => change(() => wearGarment(item))} />)}</ScrollView>}
    </ScrollView>
    <View style={ui.footer}>
      {!slots.length ? <View style={{flex: 1, justifyContent: 'center'}}><Text style={type.body}>Pick a piece to start.</Text></View>
        : saved ? <Button grow label={`Saved as ${saved.name}`} icon="check"
          onPress={() => router.push({pathname: '/outfit/[id]', params: {id: String(saved.id)}})} />
        : <Button grow kind="primary" label="Save outfit" onPress={save} />}
      <IconButton icon="shuffle" label="Shuffle outfit" onPress={() => change(() => replaceDraft(shuffleOutfit(items, slots, dress)))} />
    </View>
  </View>;
}
