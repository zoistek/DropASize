import { TextStyle, useColorScheme } from 'react-native';

// iOS system colours (grouped style) with the DropASize green as the only accent.
// Tint values are checked for 4.5:1 contrast: #3A7D00 on white = 5.1:1, #8FD14F on black = 11:1.
const light = {
  bg: '#F2F2F7',
  card: '#FFFFFF',
  label: '#000000',
  secondary: 'rgba(60,60,67,0.6)',
  tertiary: 'rgba(60,60,67,0.3)',
  separator: 'rgba(60,60,67,0.29)',
  fill: 'rgba(120,120,128,0.12)',
  tint: '#3A7D00',
  onTint: '#FFFFFF',
  danger: '#FF3B30',
  brand: '#5DBC01',
};
export type Palette = typeof light;
const dark: Palette = {
  bg: '#000000',
  card: '#1C1C1E',
  label: '#FFFFFF',
  secondary: 'rgba(235,235,245,0.6)',
  tertiary: 'rgba(235,235,245,0.3)',
  separator: 'rgba(84,84,88,0.65)',
  fill: 'rgba(120,120,128,0.24)',
  tint: '#8FD14F',
  onTint: '#0E351D',
  danger: '#FF453A',
  brand: '#8FD14F',
};

export function useColors(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

// HIG text styles. No fixed lineHeight, so Dynamic Type can grow text without clipping.
export const type = {
  largeTitle: { fontSize: 34, fontWeight: '700' },
  title1: { fontSize: 28, fontWeight: '700' },
  title2: { fontSize: 22, fontWeight: '700' },
  title3: { fontSize: 20, fontWeight: '600' },
  headline: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 17 },
  callout: { fontSize: 16 },
  subhead: { fontSize: 15 },
  footnote: { fontSize: 13 },
  caption: { fontSize: 12 },
} satisfies Record<string, TextStyle>;
export type TypeName = keyof typeof type;

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 24, xxxl: 32 };
export const radius = { card: 10, button: 12, sheet: 14 };
export const MIN_HIT = 44;
