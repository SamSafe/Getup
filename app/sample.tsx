import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Carousel } from '../components/Carousel';
import { color, space, type } from '../components/theme';
import { Button, IconButton, ui } from '../components/ui';

const tee = 'M20 8L6 17l6 11 5-3v28h26V25l5 3 6-11-14-9Q30 17 20 8z';
const trousers = 'M18 4h24l5 53H34L30 22l-4 35H13z';
const shoes = 'M6 24h14q8 11 30 13 6 2 5 9H6z';
type Piece = [label: string, path: string, fill: string];
const rows: {title: string; height: number; pieces: Piece[]}[] = [
  {title: 'Tops', height: 150, pieces: [['Coral tee', tee, '#FF6A4D'], ['Navy tee', tee, '#26344F'], ['Green tee', tee, '#3F8F6B']]},
  {title: 'Bottoms', height: 150, pieces: [['Blue jeans', trousers, '#3A4A9F'], ['Tan trousers', trousers, '#A98B5D'],
    ['Black skirt', 'M20 8h20l12 40H8z', '#2A2A33']]},
  {title: 'Shoes', height: 112, pieces: [['Dark shoes', shoes, '#1B1A3A'], ['Red shoes', shoes, '#C43A3A'], ['Grey shoes', shoes, '#8D93A3']]},
];

// A place to try mixing. Nothing here is saved to the closet or planner.
export default function Sample() {
  const insets = useSafeAreaInsets();
  const [picks, setPicks] = useState<(string | null)[]>(rows.map(row => row.pieces[0][0]));
  return <View style={{flex: 1, backgroundColor: color.sun}}>
    <ScrollView contentContainerStyle={{gap: space.sm, paddingVertical: space.md, flexGrow: 1, justifyContent: 'center'}}>
      <Text style={[type.body, {textAlign: 'center', padding: space.lg}]}>Swipe a row, or tap the clothes at the sides.</Text>
      {rows.map(({title, height, pieces}, row) => <Carousel key={title} title={title} height={height} selected={picks[row]}
        choices={pieces.map(([label, path, fill]) => ({id: label, label,
          content: <Svg width="100%" height="100%" viewBox="0 0 60 60" accessible={false}><Path d={path} fill={fill} /></Svg>}))}
        onSelect={id => setPicks(current => current.map((pick, index) => index === row ? id : pick))} />)}
    </ScrollView>
    <View style={[ui.footer, {paddingBottom: insets.bottom + space.md}]}>
      <Button grow kind="primary" icon="plus" label="Add my own clothes" onPress={() => router.replace('/add')} />
      <IconButton icon="shuffle" label="Shuffle outfit" onPress={() =>
        setPicks(rows.map(({pieces}) => pieces[Math.floor(Math.random() * pieces.length)][0]))} />
    </View>
  </View>;
}
