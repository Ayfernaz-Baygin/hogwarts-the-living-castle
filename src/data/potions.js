// İksir sayfasının yerel yardımcı verileri.

// Zorluk filtresi seçenekleri.
// API'deki 168 iksir tek tek sayıldı: difficulty yalnızca 67 iksirde dolu.
// Tek bir seviye olarak yazılmış değerler (filter[difficulty_eq] ile doğrulandı):
//   Advanced 26 · Beginner 15 · Moderate 10 · Ordinary Wizarding Level 4
// "Beginner to Moderate", "Varies" gibi aralık/belirsiz değerler bir seviyeye zorla
// yerleştirilmedi; bu iksirler yalnızca "All Potions" altında görünür.
export const POTION_DIFFICULTIES = [
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Moderate', label: 'Moderate' },
  { value: 'Advanced', label: 'Advanced' },
  { value: 'Ordinary Wizarding Level', label: 'O.W.L. Level' },
]

// Zorluk rozetinin nokta rengi (yalnızca tam eşleşen seviyeler; diğerleri nötr)
const DIFFICULTY_COLORS = {
  beginner: '#6fbf73',
  moderate: '#e3b950',
  advanced: '#d0464f',
  'ordinary wizarding level': '#9a7be0',
}

export function getDifficultyColor(difficulty) {
  if (!difficulty) return null
  return DIFFICULTY_COLORS[difficulty.toLowerCase()] ?? null
}

// API'deki "characteristics" çoğunlukla iksirin rengini anlatır:
// "Green", "Teal-coloured", "Blood red", "Blue or brown in colour"...
// Metinde ilk geçen renk kelimesi şişedeki sıvının rengi olur.
// (Spells sayfasındaki getLightColor ile aynı yöntem; renk listesi iksirlere göre.)
const LIQUID_COLORS = {
  emerald: '#2fbf71',
  lime: '#a3d65c',
  teal: '#2fb3a8',
  turquoise: '#3fd0c4',
  green: '#4caf6a',
  scarlet: '#d0313f',
  crimson: '#b5233a',
  red: '#c8323c',
  pink: '#ec7fb1',
  lilac: '#c09be8',
  violet: '#8a5ae8',
  purpl: '#9a5ce0', // purple, purplish
  blue: '#4a8fe0',
  orange: '#e88a3a',
  gold: '#e3b950',
  amber: '#d99a3a',
  yellow: '#e8cf4a',
  brown: '#8a5a35',
  black: '#3a2f40',
  grey: '#9aa0a6',
  gray: '#9aa0a6',
  silver: '#cdd4dc',
  pearl: '#e6def0', // "Mother-of-pearl sheen"
  white: '#efe9dc',
  clear: '#cfe6ee',
}

export function getPotionColor(characteristics) {
  if (!characteristics) return null

  const text = characteristics.toLowerCase()
  let color = null
  let position = Infinity

  for (const [word, hex] of Object.entries(LIQUID_COLORS)) {
    const index = text.indexOf(word)
    if (index !== -1 && index < position) {
      color = hex
      position = index
    }
  }

  return color
}

// "Newt spleens, Bananas, An orange snake" → ["Newt spleens", "Bananas", "An orange snake"]
export function splitIngredients(ingredients) {
  if (!ingredients) return []
  return ingredients
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}
