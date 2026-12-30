import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './Icon';
import { color, radius, space, type } from './theme';

type ButtonProps = {
  label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'plain' | 'danger'; icon?: IconName; grow?: boolean
};
export function Button({label, onPress, kind = 'secondary', icon, grow}: ButtonProps) {
  const tint = kind === 'primary' ? color.white : kind === 'danger' ? color.danger : color.ink;
  return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed}) => [ui.button,
    kind === 'primary' && {backgroundColor: color.ink}, kind === 'secondary' && {backgroundColor: color.white},
    grow && {flex: 1}, pressed && ui.pressed]}>
    {icon && <Icon name={icon} size={20} tint={tint} />}
    <Text style={[type.headline, {color: tint, textAlign: 'center', flexShrink: 1}]}>{label}</Text>
  </Pressable>;
}

export function IconButton({icon, label, onPress}: {icon: IconName; label: string; onPress: () => void}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={({pressed}) => [ui.iconButton, pressed && ui.pressed]}><Icon name={icon} /></Pressable>;
}

export function Chip({label, selected, onPress}: {label: string; selected: boolean; onPress: () => void}) {
  return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress}
    style={({pressed}) => [ui.chip, selected && {backgroundColor: color.ink}, pressed && ui.pressed]}>
    <Text style={[type.body, {fontWeight: '600', color: selected ? color.white : color.ink}]}>{label}</Text>
  </Pressable>;
}

export function Segments<T extends string>({options, value, onChange}: {
  options: readonly T[]; value: T; onChange: (value: T) => void
}) {
  return <View style={ui.segments}>{options.map(option => <Pressable key={option} accessibilityRole="button"
    accessibilityState={{selected: option === value}} onPress={() => onChange(option)}
    style={[ui.segment, option === value && {backgroundColor: color.ink}]}>
    <Text style={[type.body, {fontWeight: '600', color: option === value ? color.white : color.ink}]}>{option}</Text>
  </Pressable>)}</View>;
}

// Tab screens draw their own title. Pushed screens leave it to the native header.
export function Page({title, tint, actions, footer, children}: {
  title?: string; tint: string; actions?: ReactNode; footer?: ReactNode; children: ReactNode
}) {
  const insets = useSafeAreaInsets();
  return <View style={{flex: 1, backgroundColor: tint}}>
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
      contentContainerStyle={[ui.page, title ? {paddingTop: insets.top + space.lg}
        : {paddingBottom: insets.bottom + space.xl}]}>
      {title && <Title actions={actions}>{title}</Title>}
      {children}
    </ScrollView>
    {footer && <View style={[ui.footer, !title && {paddingBottom: insets.bottom + space.md}]}>{footer}</View>}
  </View>;
}

export function Title({children, actions}: {children: string; actions?: ReactNode}) {
  return <View style={ui.title}>
    <Text accessibilityRole="header" style={[type.display, {flex: 1}]}>{children}</Text>{actions}
  </View>;
}

export function Notice({children, action}: {children: string; action?: ReactNode}) {
  return <View accessibilityRole="alert" style={ui.notice}><Text style={type.body}>{children}</Text>{action}</View>;
}

export function Empty({icon, title, text, children}: {icon: IconName; title: string; text: string; children?: ReactNode}) {
  return <View style={ui.empty}>
    <Icon name={icon} size={44} />
    <Text style={[type.title, {textAlign: 'center'}]}>{title}</Text>
    <Text style={[type.body, {textAlign: 'center'}]}>{text}</Text>
    {children && <View style={{alignSelf: 'stretch', gap: space.sm, marginTop: space.sm}}>{children}</View>}
  </View>;
}

export function Field({label, hint, ...input}: {label: string; hint?: string} & TextInputProps) {
  return <View style={{gap: space.xs}}>
    <Text style={type.headline}>{label}</Text>
    <TextInput accessibilityLabel={label} accessibilityHint={hint} placeholderTextColor={color.muted} maxLength={80}
      returnKeyType="done" {...input} style={ui.field} />
    {hint && <Text style={type.caption}>{hint}</Text>}
  </View>;
}

export const ui = StyleSheet.create({
  page: {padding: space.lg, gap: space.lg, width: '100%', maxWidth: 600, alignSelf: 'center'},
  title: {flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 48},
  row: {flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center'},
  button: {minHeight: 52, paddingHorizontal: 20, paddingVertical: 12, borderRadius: radius.full, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: space.sm},
  iconButton: {width: 48, height: 48, borderRadius: radius.full, backgroundColor: color.white,
    alignItems: 'center', justifyContent: 'center'},
  chip: {minHeight: 48, paddingHorizontal: 18, paddingVertical: 10, borderRadius: radius.full,
    backgroundColor: color.white, justifyContent: 'center'},
  segments: {flexDirection: 'row', padding: space.xs, borderRadius: 28, backgroundColor: color.white},
  segment: {flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full},
  card: {backgroundColor: color.white, borderRadius: radius.card, padding: space.md, gap: space.md},
  notice: {backgroundColor: color.white, borderRadius: radius.card, padding: space.lg, gap: space.md},
  empty: {backgroundColor: color.white, borderRadius: radius.card, padding: space.xl, gap: space.sm,
    alignItems: 'center'},
  field: {...type.body, minHeight: 52, paddingHorizontal: space.lg, borderRadius: radius.tile, borderWidth: 1.5,
    borderColor: color.line, backgroundColor: color.white},
  footer: {flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md,
    width: '100%', maxWidth: 600, alignSelf: 'center'},
  pressed: {opacity: 0.7},
});
