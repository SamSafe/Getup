import Svg, { Path } from 'react-native-svg';
import { color } from './theme';

const paths = {
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4',
  hanger: 'M9.5 6.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.6v.7l8.4 5.6c1.3.9.7 2.9-.9 2.9h-15c-1.6 0-2.2-2-.9-2.9L12 11',
  heart: 'M12 20s-8-4.7-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.300 12 20 12 20z',
  calendar: 'M5 5.500h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6.500a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4',
  plus: 'M12 5v14M5 12h14',
  shuffle: 'M3 7h3.500c5 0 6 10 11 10H21M3 17h3.500c1.800 0 3-1.300 4-3M14 9.500c.900-1.500 2-2.500 3.500-2.500H21M18.500 4.500L21 7l-2.500 2.500M18.500 14.500L21 17l-2.500 2.500',
  closet: 'M4 4h16v15H4zM12 4v15M9.500 11v1.500M14.500 11v1.500M6 19v2M18 19v2',
  left: 'M14.500 5.500L8 12l6.500 6.500',
  right: 'M9.500 5.500L16 12l-6.500 6.500',
  camera: 'M4 8h3.500L9 5.500h6L16.500 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7',
  photo: 'M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 8.500v.1',
  none: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M6.500 6.500l11 11',
  check: 'M5 12.500l4.500 4.500L19 7.500',
} as const;
export type IconName = keyof typeof paths;

export function Icon({name, size = 24, tint = color.ink}: {name: IconName; size?: number; tint?: string}) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={tint} strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" accessible={false}><Path d={paths[name]} /></Svg>;
}
