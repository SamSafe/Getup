import { Pressable, Text, View } from 'react-native';
import { Collage } from './Photo';
import { color, type } from './theme';
import { ui } from './ui';
import { blockerText, type PersonalLook } from '../lib/availability';

export function OutfitCard({look, detail, selected, onPress}: {
  look: PersonalLook; detail?: string; selected?: boolean; onPress: () => void
}) {
  const note = look.blockers.length ? blockerText(look.blockers) : detail;
  return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress}
    accessibilityLabel={[look.name, note].filter(Boolean).join(', ')}
    style={({pressed}) => [ui.card, {flex: 1, maxWidth: '48.5%', gap: 8, borderWidth: 3,
      borderColor: selected ? color.ink : color.white, padding: 9}, pressed && ui.pressed]}>
    <Collage slots={look.slots} height={168} />
    <View style={{paddingHorizontal: 3}}>
      <Text numberOfLines={1} style={type.headline}>{look.name}</Text>
      {note ? <Text numberOfLines={2} style={type.caption}>{note}</Text> : null}
    </View>
  </Pressable>;
}
