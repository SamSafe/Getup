import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { tops, type Top, type Base } from '../lib/sample';

export function Canvas({base, label, children, height = 280}: {height?: number; base: Base; label: string; children: ReactNode}) {
  const skin = base === 'Silhouette' ? '#514e49' : '#d6b99d';
  return <Svg viewBox="0 0 220 280" width="100%" height={height}
    accessibilityLabel={label}>
    <Ellipse cx="110" cy="265" rx="54" ry="5" fill="#d4cfbf" />
    <G fill={skin}>
      <Circle cx="110" cy="32" r="18" />
      <Path d="M100 46h20v14l20 8 22 67q2 10-5 12-6 1-9-8l-18-45-4 68H94l-4-68-18 45q-3 9-9 8-7-2-5-12l22-67 20-8z" />
      <Path d="M94 147h32l9 111h-13l-12-85-12 85H85z" />
    </G>
    {children}
  </Svg>;
}

export function DressingCanvas({top, base, height}: {top: Top; base: Base; height?: number}) {
  return <Canvas base={base} height={height} label={`${base} wearing the ${tops[top]}, denim and tan shoes`}>
    <Path fill="#344959" d="M87 130h46l7 121h-21l-9-78-9 78H80z" />
    <Path stroke="#758089" fill="none" d="M88 141q10 1 12-9m20 0q2 10 13 9m-23-4v27" />
    {top === 'shirt' ? <G>
      <Path fill="#a65139" d="m99 56-18 6-23 65 15 6 16-39-4 42q23 6 50 0l-4-42 16 39 15-6-23-65-18-6-11 6z" />
      <Path fill="#d08363" d="m99 55 11 7-8 10-7-13zm22 0-11 7 8 10 7-13z" />
      <Path stroke="#db9674" d="M110 68v69m7-51h11v11h-11z" fill="none" />
    </G> : <G>
      <Path fill="#3e6757" d="m99 56-18 7-15 28 17 9 7-12-5 45q25 5 50 0l-5-45 7 12 17-9-15-28-18-7q-10 13-22 0z" />
      <Path d="M98 58q12 15 24 0" fill="none" stroke="#88a894" strokeWidth="3" />
    </G>}
    <Path fill="#855b3d" d="M80 249h21v12q-10 5-29 2-3-7 8-14zm39 0h21q12 7 10 14-18 3-31-2z" />
  </Canvas>;
}
