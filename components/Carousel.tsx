import { useEffect, useRef, useState, type ReactNode } from 'react';
import { FlatList, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Icon } from './Icon';
import { color, radius, space, type } from './theme';

export type Choice = {id: string; label: string; badge?: string; content: ReactNode};
const tile = 140;
const step = tile + space.sm;

// Swipe, or tap a neighbour, to bring a piece to the middle. The middle piece is the one being worn.
export function Carousel({title, choices, selected, height, onSelect, onOpen, onAdd}: {
  title: string; choices: Choice[]; selected: string | null; height: number;
  onSelect: (id: string | null) => void; onOpen?: (id: string) => void; onAdd?: () => void
}) {
  const {width} = useWindowDimensions();
  const entries: (Choice | null)[] = [null, ...choices];
  const index = Math.max(0, entries.findIndex(entry => entry?.id === selected));
  const list = useRef<FlatList>(null);
  const padding = (width - tile) / 2 - space.sm / 2;
  const offset = useRef(index * step);
  const [start] = useState(index);
  const placed = useRef(false);
  const dragging = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function choose(next: number) {
    if (next !== index && next >= 0 && next < entries.length) onSelect(entries[next]?.id ?? null);
  }
  function settle() {
    if (dragging.current) return;
    const next = Math.min(entries.length - 1, Math.max(0, Math.round(offset.current / step)));
    if (next !== index) choose(next);
    else if (Math.abs(offset.current - index * step) > 1) list.current?.scrollToOffset({offset: index * step});
  }
  // Momentum events don't fire for every way a swipe can end, so wait for scrolling to stop instead.
  const latest = useRef(settle);
  latest.current = settle;
  function settleSoon() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => latest.current(), 120);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (Math.round(offset.current / step) !== index) list.current?.scrollToOffset({offset: index * step});
  }, [index, entries.length]);

  const current = entries[index];
  const name = current ? current.label + (current.badge ? ', ' + current.badge : '') : 'None';
  return <View accessible accessibilityRole="adjustable" accessibilityLabel={title}
    accessibilityValue={{text: `${name}, ${index} of ${choices.length}`}}
    accessibilityActions={[{name: 'increment'}, {name: 'decrement'},
      ...(current && onOpen ? [{name: 'activate', label: 'Open details'}] : [])]}
    onAccessibilityAction={({nativeEvent}) => {
      if (nativeEvent.actionName === 'increment') choose(index + 1);
      else if (nativeEvent.actionName === 'decrement') choose(index - 1);
      else if (current) onOpen?.(current.id);
    }}>
    <FlatList ref={list} horizontal data={entries} extraData={selected} keyExtractor={entry => entry?.id ?? 'none'}
      showsHorizontalScrollIndicator={false} snapToInterval={step} decelerationRate="fast"
      contentOffset={{x: start * step, y: 0}} getItemLayout={(_, i) => ({length: step, offset: padding + step * i, index: i})}
      onContentSizeChange={() => {
        // Android can ignore contentOffset before the row has its full width.
        if (!placed.current) list.current?.scrollToOffset({offset: start * step, animated: false});
        placed.current = true;
      }}
      initialNumToRender={start + 3} windowSize={5} scrollEventThrottle={16}
      contentContainerStyle={{paddingHorizontal: padding}}
      onScroll={event => { offset.current = event.nativeEvent.contentOffset.x; settleSoon(); }}
      onScrollBeginDrag={() => { dragging.current = true; }}
      onScrollEndDrag={() => { dragging.current = false; settleSoon(); }}
      renderItem={({item: entry, index: i}) => {
        const middle = i === index;
        return <Pressable onPress={() => middle ? entry && onOpen?.(entry.id) : choose(i)}
          style={{width: tile, height, marginHorizontal: space.sm / 2, borderRadius: radius.card, padding: 6,
            backgroundColor: middle ? color.white : color.veil, transform: [{scale: middle ? 1 : 0.88}]}}>
          {entry ? <>
            <View style={{flex: 1, opacity: middle ? 1 : 0.75}}>{entry.content}</View>
            {middle && <Text numberOfLines={1} style={[type.caption, {color: color.ink, fontWeight: '600',
              textAlign: 'center', paddingTop: 3}]}>{entry.badge ? `${entry.label} · ${entry.badge}` : entry.label}</Text>}
          </> : <Blank icon="none" text={'No ' + title.toLowerCase()} />}
        </Pressable>;
      }}
      ListFooterComponent={onAdd && <Pressable onPress={onAdd} style={{width: tile, height, borderRadius: radius.card,
        marginHorizontal: space.sm / 2, backgroundColor: color.veil, transform: [{scale: 0.88}]}}>
        <Blank icon="plus" text={'Add ' + title.toLowerCase()} /></Pressable>} />
  </View>;
}

function Blank({icon, text}: {icon: 'none' | 'plus'; text: string}) {
  return <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4}}>
    <Icon name={icon} size={24} /><Text style={[type.caption, {color: color.ink}]}>{text}</Text>
  </View>;
}
