import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';

type AnyStyle = ViewStyle | TextStyle | ImageStyle;

const SWAP: Record<string, string> = {
  left: 'right',
  marginLeft: 'marginRight',
  paddingLeft: 'paddingRight',
  borderLeftWidth: 'borderRightWidth',
  borderLeftColor: 'borderRightColor',
  borderTopLeftRadius: 'borderTopRightRadius',
  borderBottomLeftRadius: 'borderBottomRightRadius',
};
Object.entries(SWAP).forEach(([from, to]) => {
  SWAP[to] = from;
});

const flip = (value: unknown) => (value === 'flex-start' ? 'flex-end' : value === 'flex-end' ? 'flex-start' : value);

/**
 * The same style for right-to-left reading: left and right change places and rows
 * run the other way. Written for the app's own styles, so switching to Urdu needs
 * no restart. Children aligned to the start of a column move to the other side.
 */
export function mirrorStyle<T extends AnyStyle>(style: T): T {
  const row = 'flexDirection' in style && String(style.flexDirection).startsWith('row');
  const out: Record<string, unknown> = {};

  Object.entries(style).forEach(([key, value]) => {
    if (key === 'flexDirection' && row) {
      out[key] = value === 'row' ? 'row-reverse' : 'row';
    } else if (key === 'alignSelf' || (key === 'alignItems' && !row)) {
      out[key] = flip(value);
    } else {
      out[SWAP[key] ?? key] = value;
    }
  });

  return out as T;
}
