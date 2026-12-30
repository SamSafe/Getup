import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList } from 'react-native';
import { OutfitCard } from '../components/OutfitCard';
import { color, space } from '../components/theme';
import { useToast } from '../components/Toast';
import { Button, Empty } from '../components/ui';
import { personalLooks } from '../lib/closet';
import type { PlanId } from '../lib/sample';
import { useWardrobe } from '../lib/Wardrobe';
import { dayName, planDay, planId } from '../lib/week';

function open() {
  // Outfits that are ready come first.
  try { return personalLooks().sort((a, b) => Number(!!a.blockers.length) - Number(!!b.blockers.length)); }
  catch { return null; }
}

export default function Pick() {
  const {day} = useLocalSearchParams<{day: string}>();
  const {state, update} = useWardrobe();
  const toast = useToast();
  const [looks, setLooks] = useState(open);
  const date = dayName(day);
  const current = state.days[day];
  function assign(id: PlanId | null, text: string) {
    router.back();
    if (id === current) return;
    const before = state;
    if (update(value => planDay(value, day, id))) toast(text, {label: 'Undo', onPress: () => update(() => before)});
  }
  return <>
    <Stack.Screen options={{title: date, headerRight: () => <Button kind="plain" label="Close" onPress={() => router.back()} />}} />
    <FlatList style={{backgroundColor: color.paper}} data={looks ?? []} numColumns={2} keyExtractor={look => String(look.id)}
      columnWrapperStyle={{gap: space.md}} initialNumToRender={6}
      contentContainerStyle={{padding: space.lg, paddingBottom: space.xxl * 2, gap: space.md}}
      ListHeaderComponent={current != null ? <Button label={`Clear ${date}`} onPress={() => assign(null, `${date} cleared`)} /> : undefined}
      ListEmptyComponent={looks ? <Empty icon="heart" title="No outfits to pick from" text="Save an outfit in Dress, then plan it here.">
          <Button kind="primary" label="Start mixing" onPress={() => router.dismissTo('/dress')} /></Empty>
        : <Empty icon="heart" title="Your outfits could not be opened" text="Nothing has been changed.">
          <Button kind="primary" label="Try again" onPress={() => setLooks(open())} /></Empty>}
      renderItem={({item}) => <OutfitCard look={item} selected={current === planId(item.id)}
        onPress={() => assign(planId(item.id), `${item.name} planned for ${date}`)} />} />
  </>;
}
