/** 4-point spacing scale. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const radius = {
  sm: 10,
  md: 18,
  card: 22,
  lg: 26,
  xl: 32,
  pill: 999,
} as const;

/** System font scaling is honoured up to this multiple, so layouts don't break. */
export const MAX_FONT_SCALE = 1.3;

/** Minimum comfortable touch target. */
export const HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };
