import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { color, radius, type } from './theme';
import { Icon } from './Icon';
import { garmentUri, isCutout } from '../lib/closet';
import { garmentLabel, type Category } from '../lib/garments';
import { headToToe, type Slot } from '../lib/outfits';

// Fills the tile when that trims little of the photo. Otherwise the whole photo shows, with a blurred copy behind it
// so a photo with a background doesn't look like a rectangle in a box. Cut-outs sit whole on a plain tile.
export function Photo({item, style}: {item: {id: string; category: Category; name?: string}; style?: ViewStyle}) {
  const uri = garmentUri(item.id);
  const cutout = isCutout(uri);
  const [missing, setMissing] = useState(false);
  const [photo, setPhoto] = useState(0);
  const [tile, setTile] = useState(0);
  const fills = photo > 0 && tile > 0 && Math.min(photo / tile, tile / photo) >= 0.75;
  useEffect(() => setMissing(false), [uri]);
  return <View onLayout={({nativeEvent: {layout}}) => setTile(layout.width / layout.height)}
    style={[{overflow: 'hidden', borderRadius: radius.tile, backgroundColor: cutout ? color.tile : color.paper}, style]}>
    {missing ? <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 4}}>
      <Icon name="photo" size={20} />
      <Text numberOfLines={2} style={[type.caption, {textAlign: 'center'}]}>{garmentLabel(item)}: photo missing</Text>
    </View> : <>
      {!fills && !cutout && <Image source={{uri}} resizeMode="cover" resizeMethod="resize" blurRadius={24}
        style={[StyleSheet.absoluteFill, {transform: [{scale: 1.6}]}]} accessible={false} />}
      <Image source={{uri}} resizeMode={fills && !cutout ? 'cover' : 'contain'} resizeMethod="resize" onError={() => setMissing(true)}
        onLoad={({nativeEvent: {source}}) => { if (source?.height) setPhoto(source.width / source.height); }}
        style={cutout ? styles.cutout : StyleSheet.absoluteFill} accessible={false} />
    </>}
  </View>;
}

// Every piece gets its own tile: two columns, head to toe.
export function Collage({slots, height}: {slots: Slot[]; height: number}) {
  const pieces = headToToe(slots);
  const split = Math.floor(pieces.length / 2);
  const gap = height > 150 ? 6 : 3;
  return <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    style={{height, flexDirection: 'row', gap}}>
    {[pieces.slice(0, split), pieces.slice(split)].filter(column => column.length).map((column, index) =>
      <View key={index} style={{flex: column.length === 1 && pieces.length === 3 ? 1.45 : 1, gap}}>{column.map(slot =>
        <Photo key={slot.category} item={slot} style={{flex: 1, borderRadius: height > 150 ? radius.tile : 8}} />)}
      </View>)}
  </View>;
}

const styles = StyleSheet.create({
  cutout: {position: 'absolute', top: '6%', bottom: '6%', left: '6%', right: '6%'},
});
