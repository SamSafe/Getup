import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Icon } from '../../components/Icon';
import { Photo } from '../../components/Photo';
import { color, radius, space, type } from '../../components/theme';
import { useToast } from '../../components/Toast';
import { Button, Empty, Field, Notice, Page, ui } from '../../components/ui';
import { blockerText } from '../../lib/availability';
import { deleteLook, openPersonalLook, personalLooks, readDraft, readLookSlots, renameLook, replaceDraft } from '../../lib/closet';
import { garmentLabel, type Garment } from '../../lib/garments';
import { headToToe, samePieces } from '../../lib/outfits';
import { useToday } from '../../lib/useToday';
import { useWardrobe } from '../../lib/Wardrobe';
import { dateKey, dayName, forgetOutfit, lastWorn, planDay, planId } from '../../lib/week';

export default function Outfit() {
  const id = Number(useLocalSearchParams<{id: string}>().id);
  const {state, update, available} = useWardrobe();
  const toast = useToast();
  const today = useToday();
  const [name, setName] = useState('');
  const [pieces, setPieces] = useState<Garment[] | null | undefined>(undefined);
  const refresh = useCallback(() => {
    try {
      const look = personalLooks().find(item => item.id === id);
      setName(look?.name ?? '');
      setPieces(look ? headToToe(readLookSlots(id)) : null);
    } catch { setPieces(null); }
  }, [id]);
  useFocusEffect(refresh);
  if (pieces === undefined) return null;
  if (!pieces) return <Page tint={color.paper}><Empty icon="heart" title="This outfit could not be opened"
    text="It may have been deleted."><Button label="Try again" onPress={refresh} /></Empty></Page>;

  const plan = planId(id);
  const missing = pieces.filter(item => item.status !== 'Available');
  const [year, month, date] = today.split('-').map(Number);
  const days = Array.from({length: 7}, (_, index) => dateKey(new Date(year, month - 1, date + index, 12)));
  const plannedDays = Object.values(state.days).filter(value => value === plan).length;
  const worn = lastWorn(state, plan);

  function rename(value: string) {
    setName(value);
    if (!value.trim()) return;
    try { renameLook(id, value); } catch { toast('Could not rename this outfit. Try again.'); }
  }
  function toggleDay(day: string) {
    const before = state;
    const clear = state.days[day] === plan;
    if (update(value => planDay(value, day, clear ? null : plan))) {
      toast(clear ? `${dayName(day)} cleared` : `Planned for ${dayName(day)}`, {label: 'Undo', onPress: () => update(() => before)});
    }
  }
  function openInDress() {
    try {
      const before = readDraft();
      openPersonalLook(id);
      router.dismissTo('/dress');
      if (before.length && !samePieces(before, readDraft())) toast(`Opened ${name}`, {label: 'Undo', onPress: () => {
        try { replaceDraft(before); router.navigate({pathname: '/dress', params: {restored: String(Date.now())}}); }
        catch { toast('Could not bring your last mix back.'); }
      }});
    } catch { toast('Could not open this outfit in Dress. Try again.'); }
  }
  function remove() {
    const plans = plannedDays ? ` It will also be cleared from ${plannedDays} planned ${plannedDays === 1 ? 'day' : 'days'}.` : '';
    Alert.alert(`Delete ${name}?`, `Your clothes stay in your closet.${plans} This can't be undone.`, [
      {text: 'Keep it', style: 'cancel'},
      {text: 'Delete outfit', style: 'destructive', onPress: () => {
        try { deleteLook(id); } catch { toast('Could not delete this outfit. Try again.'); return; }
        if (available) update(value => forgetOutfit(value, plan));
        router.back();
        toast(`${name} deleted`);
      }},
    ]);
  }
  return <Page tint={color.paper} footer={<>
    <Button grow label="Remix" icon="hanger" onPress={openInDress} />
    {missing.length > 0 && <Button grow kind="primary" label="Replace" icon="shuffle"
      onPress={() => router.push({pathname: '/swap', params: {lookId: String(id)}})} />}</>}>
    <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: space.sm}}>{pieces.map(item =>
      <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`${garmentLabel(item)}, ${item.status.toLowerCase()}`}
        onPress={() => router.push({pathname: '/garment/[id]', params: {id: item.id}})}
        style={({pressed}) => [ui.card, {flexGrow: 1, flexBasis: '45%', padding: 8, gap: 6}, pressed && ui.pressed]}>
        <Photo item={item} style={{height: pieces.length > 2 ? 150 : 220}} />
        <Text numberOfLines={1} style={[type.headline, {paddingHorizontal: 4}]}>{garmentLabel(item)}</Text>
        {item.status !== 'Available' && <Text style={[type.caption, {paddingHorizontal: 4}]}>{item.status}</Text>}
      </Pressable>)}</View>
    {missing.length > 0 && <Notice>{`Not ready to wear: ${blockerText(missing)}`}</Notice>}
    <Field label="Name" value={name} onChangeText={rename} />
    {available && <View style={{gap: space.sm}}>
      <Text accessibilityRole="header" style={type.headline}>Plan a day</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap: space.sm}}>{days.map(day => {
        const selected = state.days[day] === plan;
        const taken = !selected && state.days[day] != null;
        return <Pressable key={day} accessibilityRole="button" accessibilityState={{selected}} onPress={() => toggleDay(day)}
          accessibilityLabel={`${dayName(day)}${taken ? ', replaces another outfit' : ''}`}
          style={{width: 60, minHeight: 76, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center',
            backgroundColor: selected ? color.ink : color.white}}>
          <Text style={[type.caption, {color: selected ? color.white : color.ink, fontWeight: '600'}]}>{dayName(day, {weekday: 'short'})}</Text>
          <Text style={[type.title, selected && {color: color.white}]}>{Number(day.slice(8))}</Text>
          {taken && <Icon name="heart" size={14} />}
        </Pressable>;
      })}</ScrollView>
      <Text style={type.caption}>{worn ? `Last worn ${dayName(worn, {month: 'short', day: 'numeric'})}. ` : ''}
        A heart marks a day that already has an outfit.</Text>
    </View>}
    <Button kind="danger" label="Delete outfit" onPress={remove} />
  </Page>;
}
