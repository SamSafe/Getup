import { Pressable, StyleSheet, Text } from 'react-native';

export function Button({ label, onPress, selected, primary }: { label: string; onPress: () => void; selected?: boolean; primary?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }}
    onPress={onPress} style={({ pressed }) => [ui.button, (selected || primary) && ui.active, pressed && { opacity: 0.75 }]}>
    <Text style={{color: selected || primary ? '#ffffff' : '#283e34', fontWeight: '600'}}>{label}</Text>
  </Pressable>;
}
export const ui = StyleSheet.create({
  page: { padding: 20, gap: 16, width: '100%', maxWidth: 600, alignSelf: 'center' },
  title: { fontSize: 30, fontWeight: '700', color: '#233e31' },
  heading: { fontSize: 18, fontWeight: '600', color: '#263e31' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  canvas: { borderRadius: 18, backgroundColor: '#eee9dc' },
  button: { paddingHorizontal: 14, paddingVertical: 11, minHeight: 48, justifyContent: 'center', borderRadius: 9, borderWidth: 1, borderColor: '#b9c4b8' },
  active: { backgroundColor: '#294b3a', borderColor: '#294b3a' },
});
