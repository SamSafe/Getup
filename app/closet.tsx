import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../components/Icon';
import { Photo } from '../components/Photo';
import { color, radius, space, type } from '../components/theme';
import { useToast } from '../components/Toast';
import { Button, Chip, Empty, IconButton, ui } from '../components/ui';
import type { Status } from '../lib/availability';
import { listGarments, setGarmentStatuses } from '../lib/closet';
import { categories, closetCategory, garmentLabel, type Category, type Garment } from '../lib/garments';

type Filter = 'All' | Exclude<Status, 'Available'> | Category;

export default function Closet() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [items, setItems] = useState<Garment[] | null | undefined>(undefined);
  const [filter, setFilter] = useState<Filter>('All');
  // Laundry starts with everything selected, because a load usually comes back together.
  const [skipped, setSkipped] = useState<string[]>([]);
  const refresh = useCallback(() => { try { setItems(listGarments()); } catch { setItems(null); } }, []);
  useFocusEffect(refresh);
  const all = items ?? [];
  const inFilter = (value: Filter) => all.filter(item => value === 'All' || item.category === value || item.status === value);
  const filters: Filter[] = ['All', ...(['In wash', 'Away', ...categories] as const).filter(value =>
    value === filter || inFilter(value).length)];
  const visible = inFilter(filter);
  const returning = filter === 'In wash' ? visible.filter(item => !skipped.includes(item.id)) : [];
  const add = () => router.push({pathname: '/add', params: closetCategory(filter) ? {category: filter} : {}});

  function putBack() {
    try {
      setGarmentStatuses(returning.map(({id}) => ({id, status: 'Available'})));
      refresh();
      toast(`${returning.length} back in your closet`, {label: 'Undo', onPress: () => {
        try { setGarmentStatuses(returning); refresh(); } catch { toast('Could not undo. Try again.'); }
      }});
    } catch { toast('Could not update your closet. Try again.'); }
  }
  return <View style={{flex: 1}}>
    <Stack.Screen options={{headerRight: () => <IconButton icon="plus" label="Add clothes" onPress={add} />}} />
    {all.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flexGrow: 0}}
      contentContainerStyle={{gap: space.sm, padding: space.lg, paddingBottom: space.sm}}>{filters.map(value =>
        <Chip key={value} selected={value === filter} onPress={() => { setFilter(value); setSkipped([]); }}
          label={value === 'In wash' || value === 'Away' ? `${value} ${inFilter(value).length}` : value} />)}</ScrollView>}
    <FlatList data={visible} numColumns={3} keyExtractor={item => item.id} columnWrapperStyle={{gap: space.sm}}
      contentContainerStyle={{padding: space.lg, gap: space.md, paddingBottom: insets.bottom + space.xxl}}
      ListEmptyComponent={items === undefined ? undefined : items === null ? <Empty icon="closet" title="Your closet could not be opened" text="Nothing has been changed.">
          <Button kind="primary" label="Try again" onPress={refresh} /></Empty>
        : all.length ? <Empty icon="check" title={`Nothing under ${filter}`} text="Choose another filter to see the rest of your closet." />
        : <Empty icon="camera" title="Your closet is empty" text="Add one piece of clothing per photo. A plain background works best.">
          <Button kind="primary" label="Add clothes" onPress={add} /></Empty>}
      renderItem={({item}) => {
        const laundry = filter === 'In wash';
        const selected = laundry && !skipped.includes(item.id);
        return <Pressable accessibilityRole={laundry ? 'checkbox' : 'button'} accessibilityState={laundry ? {checked: selected} : undefined}
          accessibilityLabel={`${garmentLabel(item)}, ${item.status.toLowerCase()}`}
          onPress={() => laundry ? setSkipped(ids => selected ? [...ids, item.id] : ids.filter(id => id !== item.id))
            : router.push({pathname: '/garment/[id]', params: {id: item.id}})}
          style={({pressed}) => [{flex: 1, maxWidth: '32%', gap: 4}, pressed && ui.pressed]}>
          <View style={{backgroundColor: color.white, borderRadius: radius.card, padding: 6, borderWidth: 3,
            borderColor: selected ? color.ink : color.white}}>
            <Photo item={item} style={{height: 116}} />
            {selected && <View style={{position: 'absolute', right: 4, top: 4, borderRadius: radius.full, padding: 4,
              backgroundColor: color.sun}}><Icon name="check" size={18} /></View>}
          </View>
          <Text numberOfLines={1} style={[type.caption, {color: color.ink, fontWeight: '600', paddingHorizontal: 4}]}>{garmentLabel(item)}</Text>
          {item.status !== 'Available' && !laundry && <Text style={[type.caption, {paddingHorizontal: 4}]}>{item.status}</Text>}
        </Pressable>;
      }} />
    {returning.length > 0 && <View style={[ui.footer, {paddingBottom: insets.bottom + space.md}]}>
      <Button grow kind="primary" label={`Put ${returning.length} back in closet`} onPress={putBack} /></View>}
  </View>;
}
