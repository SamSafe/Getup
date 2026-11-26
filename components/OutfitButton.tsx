import { Pressable, Text, View } from 'react-native';
import type { Base, Top } from '../lib/sample';
import type { Slot } from '../lib/outfits';
import { DressingCanvas } from './DressingCanvas';
import { PersonalCanvas } from './PersonalCanvas';
import { ui } from './ui';

export type Preview = {slots: Slot[]} | {top: Top};

export function OutfitButton({preview, base, label, onPress, selected}: {
  preview: Preview; base: Base; label: string; onPress: () => void; selected?: boolean
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label}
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
