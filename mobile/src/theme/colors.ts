/** From the logo: midnight navy and gold, on white in light mode and on navy in dark mode. */
export const lightColors = {
  /** The logo's own two colours. */
  brand: '#DCAF5B',
  brandNight: '#071430',
  /** Accent for links, icons and selected things: the logo's gold, dark enough to read on white. */
  primary: '#8A5F12',
  primaryDark: '#6E4A0A',
  primaryLight: '#FAF0DA',
  /** Text and icons on a `primary` fill. */
  onPrimary: '#FFFFFF',
  /** Main buttons and selected chips. */
  ink: '#071430',
  inkPressed: '#1C2F5E',
  onInk: '#F2D394',
  secondary: '#0A6B57',
  secondaryLight: '#D9F2EB',
  background: '#FFFFFF',
  surface: '#F6F5F1',
  surfaceMuted: '#ECEBE6',
  /** Translucent surface for buttons floating over photos. */
  floatingSurface: 'rgba(255,255,255,0.94)',
  text: '#071430',
  textSecondary: '#444D66',
  muted: '#646C82',
  border: '#DDDCD5',
  error: '#C0262D',
  errorLight: '#FDE4E1',
  /** Text and icons on an `error` fill. */
  onError: '#FFFFFF',
  success: '#0A6B57',
  successLight: '#D9F2EB',
  /** The navy block at the top of Login and Profile. */
  night: '#071430',
  nightSoft: '#132754',
  onNight: '#F2D394',
  /** Flat colour blocks, each with its own text colour. The same in dark mode. */
  sun: '#E5BD6C',
  onSun: '#071430',
  lime: '#DCE9CF',
  onLime: '#21430B',
  pink: '#F6DDCB',
  onPink: '#5F2A12',
  lilac: '#DAE2F5',
  onLilac: '#13245A',
  sky: '#C5D4F3',
  onSky: '#13245A',
  peach: '#F8DDB5',
  onPeach: '#553200',
  /** Always white or navy, whatever the mode. */
  white: '#FFFFFF',
  black: '#071430',
  backdrop: 'rgba(4,11,28,0.55)',
  skeleton: '#ECEBE6',
  shadow: '#071430',
};

export type Colors = { [K in keyof typeof lightColors]: string };

/** Dark mode: the logo's navy as the background, with gold buttons and accents. */
export const darkColors: Colors = {
  ...lightColors,
  primary: '#E5BD6C',
  primaryDark: '#C99C46',
  primaryLight: '#33301F',
  onPrimary: '#071430',
  ink: '#E5BD6C',
  inkPressed: '#C99C46',
  onInk: '#071430',
  secondary: '#4FC9AE',
  secondaryLight: '#10333A',
  background: '#071430',
  surface: '#10204A',
  surfaceMuted: '#1A2D60',
  floatingSurface: 'rgba(16,32,74,0.94)',
  text: '#FAF6EC',
  textSecondary: '#CBD1E2',
  muted: '#9FAAC8',
  border: '#2B3F75',
  error: '#FF8A7E',
  errorLight: '#40202F',
  onError: '#2A0906',
  success: '#4FC9AE',
  successLight: '#10333A',
  night: '#14275A',
  nightSoft: '#1E3673',
  backdrop: 'rgba(2,6,16,0.7)',
  skeleton: '#1A2D60',
  shadow: '#000000',
};

export type ColorName = keyof Colors;

export interface ColorBlock {
  bg: string;
  /** Text and icons on it. */
  fg: string;
}
