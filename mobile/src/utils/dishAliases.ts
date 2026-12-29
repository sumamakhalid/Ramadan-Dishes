/**
 * Alternative and misspelt dish names → the spelling used in the database,
 * so "biriyani" or "nehari" still find the dish.
 */
const DISH_ALIASES: Record<string, string> = {
  biriyani: 'biryani',
  biriani: 'biryani',
  biryaani: 'biryani',
  briyani: 'biryani',
  nehari: 'nihari',
  nahari: 'nihari',
  karhai: 'karahi',
  kadhai: 'karahi',
  korma: 'qorma',
  kurma: 'qorma',
  samosay: 'samosa',
  samose: 'samosa',
  pakora: 'pakoray',
  pakoras: 'pakoray',
  pakode: 'pakoray',
  khir: 'kheer',
  jaman: 'jamun',
  dal: 'daal',
  firnee: 'firni',
  phirni: 'firni',
  halva: 'halwa',
  kebab: 'kabab',
  bhaji: 'bhujia',
  parontha: 'paratha',
  bhalla: 'baray',
  bhallay: 'baray',
};

/** Replaces known alternative spellings word by word; other text is left as typed. */
export function normalizeDishQuery(query: string): string {
  return query
    .trim()
    .split(/\s+/)
    .map(word => DISH_ALIASES[word.toLowerCase()] ?? word)
    .join(' ');
}
