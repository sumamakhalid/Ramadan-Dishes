/**
 * Everyday Pakistani names and spellings people type ("aloo", "pyaz"), keyed by
 * ingredient slug. The API only has the English names, so search also checks these.
 */
export const INGREDIENT_ALIASES: Record<string, string[]> = {
  egg: ['anda', 'anday', 'andey', 'ande'],
  potato: ['aloo', 'alu'],
  onion: ['pyaz', 'piyaz', 'pyaaz'],
  tomato: ['tamatar', 'timatar'],
  chicken: ['murgi', 'murghi', 'murgh'],
  beef: ['gosht', 'gaye ka gosht', 'bara gosht'],
  mutton: ['gosht', 'bakra', 'chhota gosht'],
  'minced-meat': ['qeema', 'keema', 'qima'],
  fish: ['machli', 'machhli'],
  rice: ['chawal', 'chaawal'],
  yogurt: ['dahi', 'dahee', 'curd'],
  milk: ['doodh', 'dudh'],
  spinach: ['palak'],
  'mustard-greens': ['sarson', 'saag'],
  cauliflower: ['gobi', 'gobhi', 'phool gobi'],
  peas: ['matar', 'mattar'],
  okra: ['bhindi'],
  garlic: ['lehsan', 'lahsun'],
  ginger: ['adrak'],
  'green-chili': ['hari mirch', 'hari mirchain', 'green chilli'],
  'coriander-leaves': ['dhania', 'dhaniya', 'hara dhania'],
  mint: ['podina', 'pudina'],
  lemon: ['nimbu', 'leemu', 'lemu'],
  carrot: ['gajar'],
  capsicum: ['shimla mirch'],
  cucumber: ['khira', 'kheera'],
  'wheat-flour': ['atta', 'aata'],
  'all-purpose-flour': ['maida'],
  'gram-flour': ['besan'],
  semolina: ['sooji', 'suji'],
  ghee: ['ghee', 'desi ghee'],
  sugar: ['cheeni', 'chini'],
  butter: ['makhan', 'makkhan'],
  cream: ['malai'],
  'white-chickpeas': ['chana', 'chanay', 'cholay', 'kabuli chana'],
  'chana-dal': ['chana daal'],
  'masoor-dal': ['masoor', 'daal', 'dal'],
  'moong-dal': ['moong'],
  'urad-dal': ['mash', 'maash'],
  cornmeal: ['makai', 'makki'],
  almonds: ['badam', 'badaam'],
  pistachios: ['pista'],
  raisins: ['kishmish'],
  coconut: ['nariyal', 'khopra'],
  tamarind: ['imli'],
  cardamom: ['elaichi', 'ilaichi'],
  cloves: ['laung'],
  saffron: ['zafran', 'kesar'],
};

/** Lowercases, trims and collapses spaces so searches match regardless of typing. */
export function normalizeSearch(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, ' ');
}
