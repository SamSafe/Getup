import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OutfitCard } from '../../components/OutfitCard';
import { color, space } from '../../components/theme';
import { Button, Empty, IconButton, Notice, Segments, Title } from '../../components/ui';
import type { PersonalLook } from '../../lib/availability';
import { personalLooks } from '../../lib/closet';
import { useWardrobe } from '../../lib/Wardrobe';
import { dayName, lastWorn, planId } from '../../lib/week';

const views = ['Ready now', 'All saved'] as const;

export default function Outfits() {
  const insets = useSafeAreaInsets();
  const {state} = useWardrobe();
  const [looks, setLooks] = useState<PersonalLook[] | null | undefined>(undefined);
  const [view, setView] = useState<typeof views[number]>('Ready now');
  const refresh = useCallback(() => { try { setLooks(personalLooks()); } catch { setLooks(null); } }, []);
  useFocusEffect(refresh);
  const visible = (looks ?? []).filter(look => view === 'All saved' || !look.blockers.length);
  return <FlatList style={{backgroundColor: color.mint}} data={visible} numColumns={2} keyExtractor={look => String(look.id)}
    columnWrapperStyle={{gap: space.md}} initialNumToRender={6}
    contentContainerStyle={{padding: space.lg, paddingTop: insets.top + space.lg, gap: space.md,
      width: '100%', maxWidth: 600, alignSelf: 'center'}}
    ListHeaderComponent={<View style={{gap: space.lg}}>
      <Title actions={<IconButton icon="plus" label="Mix a new outfit" onPress={() => router.navigate('/dress')} />}>Your outfits</Title>
      {looks === null && <Notice action={<Button kind="primary" label="Try again" onPress={refresh} />}>Your outfits could not be opened.</Notice>}
      {looks && looks.length > 0 && <Segments options={views} value={view} onChange={setView} />}
    </View>}
    ListEmptyComponent={!looks ? undefined : looks.length ? <Empty icon="hanger" title="None ready right now"
        text="Each saved outfit has a piece in the wash or away.">
        <Button kind="primary" label="See all saved" onPress={() => setView('All saved')} /></Empty>
      : <Empty icon="heart" title="No outfits yet" text="Swipe clothes together in Dress and save the ones you like.">
        <Button kind="primary" label="Start mixing" onPress={() => router.navigate('/dress')} /></Empty>}
    renderItem={({item}) => {
      const worn = lastWorn(state, planId(item.id));
      return <OutfitCard look={item} detail={worn && 'Worn ' + dayName(worn, {month: 'short', day: 'numeric'})}
        onPress={() => router.push({pathname: '/outfit/[id]', params: {id: String(item.id)}})} />;
    }} />;
}
