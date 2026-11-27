import { Pressable, Text, View } from 'react-native';
import { tops, type Base, type Top } from '../lib/sample';
import type { Slot } from '../lib/outfits';
import { DressingCanvas } from './DressingCanvas';
import { PersonalCanvas } from './PersonalCanvas';
import { ui } from './ui';

export type Preview = {id: number; slots: Slot[]} | {id: number; top: Top};

export function OutfitButton({preview, base, label, onPress, selected}: {
  preview: Preview; base: Base; label: string; onPress: () => void; selected?: boolean
}) {
  const detail = 'slots' in preview ? preview.slots.map(slot => slot.category).join(', ') : tops[preview.top];
  return <Pressable accessibilityRole="button" accessibilityLabel={label + ', outfit ' + preview.id + ', ' + detail}
    accessibilityState={{selected}} onPress={onPress}
    style={({pressed}) => [ui.button, {flexDirection:'row', justifyContent:'flex-start',
      alignItems:'center', gap:12, opacity:pressed ? 0.75 : 1}, selected && ui.active]}>
    <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[ui.canvas, {width:56, overflow:'hidden'}]}>
      {'slots' in preview ? <PersonalCanvas base={base} slots={preview.slots} height={70} />
        : <DressingCanvas base={base} top={preview.top} height={70} />}
    </View>
    <Text style={{flex:1, fontWeight:'600', color:selected ? '#ffffff' : '#283e34'}}>{label}</Text>
  </Pressable>;
}
