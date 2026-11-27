import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { garmentUri } from '../lib/closet';
import { categories, wearableGarments, type Category, type Garment } from '../lib/garments';
import type { Slot } from '../lib/outfits';
import { Button, ui } from './ui';

function Piece({item, index, selected, onPress}: {
  item: Garment; index: number; selected: boolean; onPress: () => void
}) {
  const [missing, setMissing] = useState(false);
  if (missing) return <View style={{width:88, justifyContent:'center'}}><Text>Photo unavailable</Text></View>;
  return <Pressable accessibilityRole="button" accessibilityState={{selected}}
    accessibilityLabel={item.category + ', piece ' + (index + 1)} onPress={onPress}
    style={[ui.button, {width:88, paddingHorizontal:4, paddingVertical:4}, selected && ui.active]}>
    <Image source={{uri:garmentUri(item.id)}} onError={() => setMissing(true)}
      resizeMode="contain" style={{height:72}} />
  </Pressable>;
}

export function GarmentTray({items, slots, onWear}: {
  items: Garment[]; slots: Slot[]; onWear: (item: Garment) => void
}) {
  const [filter, setFilter] = useState<Category | 'All'>('All');
  const visible = wearableGarments(items, filter);
  return <View style={{gap:8}}>
    {items.length > 0 && <>
      <ScrollView horizontal contentContainerStyle={{gap:6}}>
        {(['All', ...categories] as const).map(category => <Button key={category} label={category}
          selected={category === filter} onPress={() => setFilter(category)} />)}
      </ScrollView>
      <FlatList horizontal key={filter} data={visible} keyExtractor={item => garmentUri(item.id)}
        contentContainerStyle={{gap:8}} renderItem={({item, index}) =>
          <Piece item={item} index={index} selected={slots.some(slot => slot.id === item.id)}
            onPress={() => onWear(item)} />}
        ListEmptyComponent={<Text>No available pieces in this view.</Text>} />
    </>}
    <View style={ui.row}>
      <Button primary={!items.length} label={filter === 'All' ? 'Add clothing' : 'Add to ' + filter}
        onPress={() => router.push({pathname:'/closet', params:{category:filter}})} />
      {!items.length && <Button label="Try sample wardrobe" onPress={() => router.push('/sample')} />}
    </View>
  </View>;
}
