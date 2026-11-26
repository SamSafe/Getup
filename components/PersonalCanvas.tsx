import { Image } from 'react-native-svg';
import { Canvas } from './DressingCanvas';
import { garmentUri } from '../lib/closet';
import type { Base } from '../lib/sample';
import type { Category } from '../lib/garments';
import type { Slot } from '../lib/outfits';

// The sequence also sets the paint order. Outerwear always covers tops.
const layers: [Category, number, number, number, number][] = [
  ['Bottoms', 78, 128, 64, 123], ['Tops', 58, 54, 104, 84],
  ['Outerwear', 53, 53, 114, 113], ['Shoes', 72, 242, 78, 24],
  ['Headwear', 86, 3, 48, 32], ['Accessories', 104, 70, 42, 50],
];

export function PersonalCanvas({slots,base,height}: {slots: Slot[]; base: Base; height?: number}) {
  const label = [base,...slots.map(slot => slot.category)].join(', ');
  return <Canvas base={base} height={height} label={label}>
    {layers.map(([category,x,y,width,height]) => {
      const item = slots.find(slot => slot.category === category);
      return item && <Image key={category} href={{uri: garmentUri(item.id)}}
        {...{x,y,width,height}} preserveAspectRatio="xMidYMid meet" />;
    })}
  </Canvas>;
}
