export const color = {
  ink: '#1B1A3A', muted: '#4B4A6B', line: '#7A7993', white: '#FFFFFF', paper: '#F3F4FB', tile: '#DDE0EE',
  sky: '#D9E4FF', sun: '#FFD84D', mint: '#C9F0DC', lilac: '#E6DAFF', danger: '#A3162E',
  veil: '#FFFFFF8C', shade: '#1B1A3A99',
} as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { tile: 14, card: 22, full: 999 } as const;
export const type = {
  display: { fontSize: 32, lineHeight: 36, fontWeight: '800', letterSpacing: -0.8, color: color.ink },
  title: { fontSize: 22, lineHeight: 27, fontWeight: '800', letterSpacing: -0.4, color: color.ink },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '700', color: color.ink },
  body: { fontSize: 16, lineHeight: 22, color: color.ink },
  caption: { fontSize: 13, lineHeight: 18, color: color.muted },
} as const;
