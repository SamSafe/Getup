import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '../../components/Icon';
import { Collage } from '../../components/Photo';
import { color, type } from '../../components/theme';
import { useToast } from '../../components/Toast';
import { Button, Empty, Notice, Page, ui } from '../../components/ui';
import { blockerText, type PersonalLook } from '../../lib/availability';
import { listGarments, personalLooks } from '../../lib/closet';
import { useToday } from '../../lib/useToday';
import { useWardrobe } from '../../lib/Wardrobe';
import { dateKey, dayName, planId, suggestions, wearOn } from '../../lib/week';

export default function Today() {
  const {state, update, available} = useWardrobe();
  const toast = useToast();
  const today = useToday();
  const [looks, setLooks] = useState<PersonalLook[] | null>(null);
  const [hasClothes, setHasClothes] = useState(false);
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const refresh = useCallback(() => {
    try { setLooks(personalLooks()); setHasClothes(listGarments().length > 0); setFailed(false); }
    catch { setFailed(true); }
  }, []);
  useFocusEffect(refresh);

  if (!looks && !failed) return <Page title={dayName(today)} tint={color.sky}>{null}</Page>;
  const all = looks ?? [];
  const find = (day: string) => all.find(look => planId(look.id) === state.days[day]);
  const planned = find(today);
  const ideas = suggestions(state, all);
  const look = planned ?? ideas[turn % ideas.length];
  const wearing = !!planned && state.worn?.[today] === planId(planned.id);
  const [year, month, day] = today.split('-').map(Number);
  const tomorrow = dateKey(new Date(year, month - 1, day + 1, 12));

  function wear() {
    const before = state;
    if (update(current => wearOn(current, today, planId(look!.id)))) {
      toast('Wearing ' + look!.name + ' today', {label: 'Undo', onPress: () => update(() => before)});
    }
  }
  const title = wearing ? 'Looking good today' : planned ? `Here's your ${dayName(today)}` : dayName(today);
  return <Page title={title} tint={color.sky}>
    {failed ? <Notice action={<Button label="Try again" kind="primary" onPress={refresh} />}>Your clothes could not be opened.</Notice>
      : !look ? all.length ? <Empty icon="hanger" title="Nothing is ready to wear"
          text="Every saved outfit has a piece in the wash or away.">
          <Button label="Mix something new" kind="primary" onPress={() => router.navigate('/dress')} />
          <Button label="See what's missing" kind="plain" onPress={() => router.navigate('/outfits')} />
        </Empty> : hasClothes ? <Empty icon="hanger" title="Mix your first outfit" text="Save one you like and it will show up here.">
          <Button label="Start mixing" kind="primary" onPress={() => router.navigate('/dress')} />
        </Empty> : <Empty icon="camera" title="Start with a few clothes"
          text="Photograph two tops, some bottoms and a pair of shoes. Then swipe to match them.">
          <Button label="Add clothes" kind="primary" onPress={() => router.push('/add')} />
          <Button label="Try sample clothes" kind="plain" onPress={() => router.push('/sample')} />
        </Empty> : <>
      {!planned && <Text style={type.body}>Nothing planned yet. How about this one?</Text>}
      <Pressable accessibilityRole="button" accessibilityLabel={`${look.name}, see outfit`}
        onPress={() => router.push({pathname: '/outfit/[id]', params: {id: String(look.id)}})}
        style={({pressed}) => [ui.card, pressed && ui.pressed]}>
        <Collage slots={look.slots} height={look.slots.length > 2 ? 360 : 250} />
        <View style={{paddingHorizontal: 4, paddingBottom: 2}}>
          <Text style={type.title}>{look.name}</Text>
          {look.blockers.length > 0 && <Text style={type.body}>{blockerText(look.blockers)}</Text>}
        </View>
      </Pressable>
      {available && <View style={{flexDirection: 'row', gap: 8}}>
        {wearing ? <View accessible style={[ui.button, {flex: 1}]}><Icon name="check" /><Text style={type.headline}>Wearing it</Text></View>
          : look.blockers.length ? <Button grow kind="primary" label="Find replacements"
            onPress={() => router.push({pathname: '/swap', params: {lookId: String(look.id)}})} />
          : <Button grow kind="primary" label="Wear it" onPress={wear} />}
        {!planned && ideas.length > 1 ? <Button label="Another" onPress={() => setTurn(turn + 1)} />
          : <Button label="Change" onPress={() => router.push({pathname: '/pick', params: {day: today}})} />}
      </View>}
    </>}
    {available ? all.length > 0 && !failed && <Pressable accessibilityRole="button"
      onPress={() => router.push({pathname: '/pick', params: {day: tomorrow}})}
      style={({pressed}) => [ui.card, {flexDirection: 'row', alignItems: 'center', padding: 16}, pressed && ui.pressed]}>
      <View style={{flex: 1}}><Text style={type.caption}>Tomorrow</Text>
        <Text style={type.headline}>{find(tomorrow)?.name ?? 'Pick an outfit'}</Text></View>
      <Icon name="right" />
    </Pressable> : <Notice action={<Button label="Open Week" onPress={() => router.navigate('/week')} />}>
      Your planner could not be opened. Your clothes and outfits are fine.</Notice>}
  </Page>;
}
