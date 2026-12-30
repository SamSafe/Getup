import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '../../components/Icon';
import { Collage } from '../../components/Photo';
import { color, radius, space, type } from '../../components/theme';
import { Button, Empty, IconButton, Notice, Page, ui } from '../../components/ui';
import { blockerText, type PersonalLook } from '../../lib/availability';
import { personalLooks } from '../../lib/closet';
import { useToday } from '../../lib/useToday';
import { useWardrobe } from '../../lib/Wardrobe';
import { dateKey, dayName, daysOfWeek, planId } from '../../lib/week';

export default function Week() {
  const {state, available, retry, repair} = useWardrobe();
  const today = useToday();
  const [offset, setOffset] = useState(0);
  const [looks, setLooks] = useState<PersonalLook[]>([]);
  const [failed, setFailed] = useState(false);
  const refresh = useCallback(() => {
    try { setLooks(personalLooks()); setFailed(false); } catch { setFailed(true); }
  }, []);
  useFocusEffect(refresh);
  if (!available) return <Page title="Your week" tint={color.lilac}>
    <Empty icon="calendar" title="Your planner needs repair"
      text="Some of it could not be read. Repairing keeps every planned day that can be, and stores a copy of the original. Your clothes and outfits are safe.">
      <Button kind="primary" label="Repair planner" onPress={repair} />
      <Button kind="plain" label="Try opening it again" onPress={retry} />
    </Empty></Page>;
  const days = daysOfWeek(new Date(), offset).map(dateKey);
  const short = {month: 'short', day: 'numeric'} as const;
  return <Page title={offset === 0 ? 'Your week' : offset === 1 ? 'Next week' : offset === -1 ? 'Last week' : 'Week plan'}
    tint={color.lilac} actions={<>
      <IconButton icon="left" label="Previous week" onPress={() => setOffset(offset - 1)} />
      <IconButton icon="right" label="Next week" onPress={() => setOffset(offset + 1)} /></>}>
    <View style={[ui.row, {justifyContent: 'space-between'}]}>
      <Text style={type.body}>{dayName(days[0], short)} to {dayName(days[6], short)}</Text>
      {offset !== 0 && <Button label="This week" onPress={() => setOffset(0)} />}
    </View>
    {failed && <Notice action={<Button label="Try again" onPress={refresh} />}>Your outfits could not be opened.</Notice>}
    <View style={{gap: space.sm}}>{days.map(key => {
      const plan = state.days[key];
      const look = looks.find(item => planId(item.id) === plan);
      const sample = state.looks.find(item => item.id === plan);
      const note = look && key >= today && look.blockers.length ? blockerText(look.blockers)
        : look && state.worn?.[key] === plan ? 'Worn' : '';
      const text = look?.name ?? (sample ? sample.name + ' (sample)' : plan != null ? 'Outfit unavailable' : 'Pick an outfit');
      return <Pressable key={key} accessibilityRole="button"
        accessibilityLabel={[dayName(key, {weekday: 'long', ...short}), key === today && 'today', text, note].filter(Boolean).join(', ')}
        onPress={() => router.push({pathname: '/pick', params: {day: key}})}
        style={({pressed}) => [ui.card, {flexDirection: 'row', alignItems: 'center', padding: space.sm, minHeight: 80},
          plan == null && {backgroundColor: color.veil}, pressed && ui.pressed]}>
        <View style={{width: 56, minHeight: 64, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center',
          backgroundColor: key === today ? color.sun : 'transparent'}}>
          <Text style={[type.caption, {color: color.ink, fontWeight: '600'}]}>{dayName(key, {weekday: 'short'})}</Text>
          <Text style={type.title}>{Number(key.slice(8))}</Text>
        </View>
        <View style={{flex: 1}}>
          <Text numberOfLines={1} style={plan == null ? [type.body, {color: color.muted}] : type.headline}>{text}</Text>
          {note ? <Text numberOfLines={2} style={type.caption}>{note}</Text> : null}
        </View>
        {look ? <View style={{width: 72}}><Collage slots={look.slots} height={64} /></View>
          : <View style={{padding: 12}}><Icon name={plan == null ? 'plus' : 'right'} /></View>}
      </Pressable>;
    })}</View>
  </Page>;
}
