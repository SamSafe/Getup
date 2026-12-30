import { useMemo, useRef, useState } from 'react';
import { Image, PanResponder, StyleSheet, View } from 'react-native';
import { color, radius } from './theme';
import { dragCorner, type Corner, type Crop } from '../lib/crop';

const corners: Corner[] = [{x: 'left', y: 'top'}, {x: 'right', y: 'top'}, {x: 'left', y: 'bottom'}, {x: 'right', y: 'bottom'}];
const touch = 48;

function Handle({corner, crop, size, onChange}: {
  corner: Corner; crop: Crop; size: {width: number; height: number}; onChange: (crop: Crop) => void
}) {
  const latest = useRef({crop, size, onChange});
  latest.current = {crop, size, onChange};
  const start = useRef(crop);
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { start.current = latest.current.crop; },
    onPanResponderMove: (_, {dx, dy}) => {
      const {size, onChange} = latest.current;
      onChange(dragCorner(start.current, corner, dx / size.width, dy / size.height));
    },
  }), [corner]);
  return <View {...pan.panHandlers} style={{position: 'absolute', width: touch, height: touch, alignItems: 'center',
    justifyContent: 'center', left: crop[corner.x] * size.width - touch / 2, top: crop[corner.y] * size.height - touch / 2}}>
    <View style={{width: 24, height: 24, borderRadius: 12, backgroundColor: color.sun, borderWidth: 3, borderColor: color.ink}} />
  </View>;
}

export function Cropper({uri, width, height, crop, onChange}: {
  uri: string; width: number; height: number; crop: Crop; onChange: (crop: Crop) => void
}) {
  const [space, setSpace] = useState(0);
  const scale = Math.min((space - touch) / width, 320 / height);
  const size = {width: width * scale, height: height * scale};
  const x = (value: number) => value * size.width;
  const y = (value: number) => value * size.height;
  const shade = {position: 'absolute', backgroundColor: color.shade} as const;
  return <View onLayout={event => setSpace(event.nativeEvent.layout.width)}
    style={{alignItems: 'center', padding: touch / 2, backgroundColor: color.white, borderRadius: radius.card, minHeight: 200}}>
    {space > 0 && <View style={size}>
      <Image source={{uri}} accessibilityLabel="Photo of the garment" style={StyleSheet.absoluteFill} />
      <View style={[shade, {left: 0, right: 0, top: 0, height: y(crop.top)}]} />
      <View style={[shade, {left: 0, right: 0, bottom: 0, top: y(crop.bottom)}]} />
      <View style={[shade, {left: 0, width: x(crop.left), top: y(crop.top), height: y(crop.bottom - crop.top)}]} />
      <View style={[shade, {right: 0, left: x(crop.right), top: y(crop.top), height: y(crop.bottom - crop.top)}]} />
      {corners.map(corner => <Handle key={corner.x + corner.y} {...{corner, crop, size, onChange}} />)}
    </View>}
  </View>;
}
