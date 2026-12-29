/**
 * Scales recipe quantities for the servings stepper.
 *
 * Only the first number in a quantity is scaled ("2 cups", "1½ tsp",
 * "about 3/4 cup"); anything without a number ("to taste", "a pinch") is returned unchanged. Results use friendly fractions (¼ ½ ¾ ⅓ ⅔).
 */

const UNICODE_FRACTIONS: Record<string, number> = {
  '¼': 1 / 4,
  '½': 1 / 2,
  '¾': 3 / 4,
  '⅓': 1 / 3,
  '⅔': 2 / 3,
  '⅛': 1 / 8,
};

const FRIENDLY: [number, string][] = [
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [1 / 2, '½'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
];

// whole + unicode fraction | whole + space + a/b | a/b | unicode fraction | decimal or whole
const NUMBER = /(\d+)\s*([¼½¾⅓⅔⅛])|(\d+)\s+(\d+)\/(\d+)|(\d+)\/(\d+)|([¼½¾⅓⅔⅛])|(\d+(?:\.\d+)?)/;

function parse(match: RegExpMatchArray): number {
  const [, w1, uf1, w2, n2, d2, n3, d3, uf4, dec] = match;
  if (w1 && uf1) {
    return Number(w1) + UNICODE_FRACTIONS[uf1];
  }
  if (w2 && n2 && d2) {
    return Number(w2) + Number(n2) / Number(d2);
  }
  if (n3 && d3) {
    return Number(n3) / Number(d3);
  }
  if (uf4) {
    return UNICODE_FRACTIONS[uf4];
  }
  return Number(dec);
}

/** Formats a number with a friendly fraction: 1.5 → "1½", 0.25 → "¼", 12.4 → "12". */
export function formatAmount(value: number): string {
  if (value >= 10) {
    return String(Math.round(value));
  }

  const whole = Math.floor(value);
  const fraction = value - whole;

  if (fraction < 0.07) {
    return String(whole || (value > 0 ? '¼' : '0'));
  }
  if (fraction > 0.93) {
    return String(whole + 1);
  }

  const [, symbol] = FRIENDLY.reduce((best, candidate) =>
    Math.abs(candidate[0] - fraction) < Math.abs(best[0] - fraction) ? candidate : best,
  );

  return whole > 0 ? `${whole}${symbol}` : symbol;
}

export function scaleQuantity(quantity: string | null | undefined, factor: number): string | null {
  if (!quantity) {
    return quantity ?? null;
  }
  if (factor === 1) {
    return quantity;
  }

  const match = quantity.match(NUMBER);
  if (!match || match.index === undefined) {
    return quantity;
  }

  const scaled = formatAmount(parse(match) * factor);
  return quantity.slice(0, match.index) + scaled + quantity.slice(match.index + match[0].length);
}
