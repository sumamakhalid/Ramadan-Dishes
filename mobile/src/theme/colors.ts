/** Bold and colourful: white paper, near-black ink, and flat blocks of colour. */
export const lightColors = {
  /** Ramadan Dishes logo orange. Only for the logo. */
  brand: '#F26A16',
  /** Accent for links, icons and selected things. */
  primary: '#C8322B',
  primaryDark: '#A32520',
  primaryLight: '#FDE4E1',
  /** Text and icons on a `primary` fill. */
  onPrimary: '#FFFFFF',
  /** Main buttons and selected chips. */
  ink: '#1B1720',
  inkPressed: '#3A3442',
  onInk: '#FFFFFF',
  secondary: '#0A6B57',
  secondaryLight: '#D9F2EB',
  background: '#FFFFFF',
  surface: '#F5F4F7',
  surfaceMuted: '#ECEAF0',
  /** Translucent surface for buttons floating over photos. */
  floatingSurface: 'rgba(255,255,255,0.94)',
  text: '#1B1720',
  textSecondary: '#55505F',
  muted: '#6E6977',
  border: '#DFDCE5',
  error: '#C0262D',
  errorLight: '#FDE4E1',
  success: '#0A6B57',
  successLight: '#D9F2EB',
  /** Flat colour blocks, each with its own text colour. The same in dark mode. */
  sun: '#FFD65C',
  onSun: '#3A2300',
  lime: '#D8F0C4',
  onLime: '#21430B',
  pink: '#FFD9E6',
  onPink: '#6A1034',
  lilac: '#E4DCFF',
  onLilac: '#2E1A6B',
  sky: '#C9DBFF',
  onSky: '#152057',
  peach: '#FFD3B5',
  onPeach: '#5A2200',
  /** Always white or near-black, whatever the mode. */
  white: '#FFFFFF',
  black: '#1B1720',
  backdrop: 'rgba(19,16,23,0.5)',
  skeleton: '#ECEAF0',
  shadow: '#1B1720',
};

export type Colors = { [K in keyof typeof lightColors]: string };

/** Dark mode: near-black violet with the same colour blocks, so it stays lively. */
export const darkColors: Colors = {
  ...lightColors,
  primary: '#FF7D70',
  primaryDark: '#F2655A',
  primaryLight: '#43201F',
  onPrimary: '#2A0906',
  ink: '#FFFFFF',
  inkPressed: '#D9D5E0',
  onInk: '#1B1720',
  secondary: '#4FC9AE',
  secondaryLight: '#14332C',
  background: '#131017',
  surface: '#201C26',
  surfaceMuted: '#2D2835',
  floatingSurface: 'rgba(32,28,38,0.94)',
  text: '#F7F5FA',
  textSecondary: '#C6C0CF',
  muted: '#9F98AB',
  border: '#3B3545',
  error: '#FF7D70',
  errorLight: '#43201F',
  success: '#4FC9AE',
  successLight: '#14332C',
  backdrop: 'rgba(0,0,0,0.65)',
  skeleton: '#2D2835',
  shadow: '#000000',
};

export type ColorName = keyof Colors;

export interface ColorBlock {
  bg: string;
  /** Text and icons on it. */
  fg: string;
}
