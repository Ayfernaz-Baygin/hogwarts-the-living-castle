// Büyü sayfasının yerel yardımcı verileri.

// Kategori filtresi seçenekleri.
// API'deki 345 büyü tek tek sayılarak seçildi: yalnızca filter[category_eq] ile
// en az 10 sonuç dönen gerçek kategoriler. (Örn. "Charm" → 174, "Conjuration" → 10)
// Not: "Charm, Conjuration" gibi birden çok kategorili büyüler yalnızca "All Spells" altında görünür.
export const SPELL_CATEGORIES = [
  'Charm',
  'Curse',
  'Jinx',
  'Hex',
  'Transfiguration',
  'Dark charm',
  'Conjuration',
]

// Büyü "okulları": Spells sayfasındaki kartın atmosferi (renk, simge, hover efekti) buna göre seçilir.
// Yeni kategori UYDURULMAZ: okul, API'deki gerçek kategori metnindeki kelimelerden bulunur.
//   "Curse", "Hex", "Jinx", "Dark charm", "Dark Arts"           → offensive (saldırı, zarar veren)
//   "Healing spell", "Counter-charm", "Counter-curse", …          → protective (koruma, iyileştirme)
//   "Transfiguration", "Conjuration", "Vanishment", …            → transfiguration (dönüştürme)
//   "Charm", "Spell", "Magical transportation", kategori yok     → charm (diğer büyüler)
// Birden çok kategorili büyülerde ("Charm, Curse") öncelik bu listedeki sıradır.
export const SPELL_SCHOOLS = [
  { id: 'offensive', label: 'Curses, Hexes & Jinxes' },
  { id: 'protective', label: 'Healing & Counter-spells' },
  { id: 'transfiguration', label: 'Transfiguration & Conjuration' },
  { id: 'charm', label: 'Charms & Other Spells' },
]

// Tek bir kategori adının okulu ("Counter-curse" → protective; "curse" kelimesi içerse de karşı-büyüdür)
function schoolOfPart(part) {
  if (part.startsWith('counter') || part.includes('healing')) return 'protective'
  if (['curse', 'hex', 'jinx', 'dark'].some((word) => part.includes(word))) return 'offensive'
  if (['transfiguration', 'transformation', 'conjuration', 'vanishment'].some((word) => part.includes(word))) return 'transfiguration'
  return 'charm'
}

// "Healing spell, Counter-curse, Charm" → "protective"
export function getSpellSchool(category) {
  if (!category) return 'charm'
  const parts = category.toLowerCase().split(/[,/]/).map((part) => part.trim())
  const found = parts.map(schoolOfPart)
  return SPELL_SCHOOLS.find((school) => found.includes(school.id)).id
}

// API'deki "light" metni serbest yazı: "Blue", "Red or purple", "Icy blue", "None"...
// Metinde ilk geçen renk kelimesini bulup kartın vurgu rengi olarak kullanıyoruz.
const LIGHT_COLORS = {
  scarlet: '#e8424f',
  red: '#e0473c',
  orange: '#f0883e',
  gold: '#e8c25a',
  yellow: '#f2d65b',
  green: '#4fcf7d',
  turquoise: '#3fd0c4',
  blue: '#5aa9f2',
  violet: '#9a6cf0',
  purpl: '#b06df0', // "purple" ve "purplish" ikisini de yakalar
  pink: '#f17db8',
  silver: '#d3dae2',
  white: '#f3eee2',
  grey: '#a3a7ad',
  gray: '#a3a7ad',
}

// "Red or purple" → kırmızı (ilk geçen renk). Renk yoksa ("None") → null
export function getLightColor(light) {
  if (!light) return null

  const text = light.toLowerCase()
  let color = null
  let position = Infinity

  for (const [word, hex] of Object.entries(LIGHT_COLORS)) {
    const index = text.indexOf(word)
    if (index !== -1 && index < position) {
      color = hex
      position = index
    }
  }

  return color
}

// "Lumos Maxima(LOO-mos MAX-i-muh)" → { words: "Lumos Maxima", pronunciation: "LOO-mos MAX-i-muh" }
// Parantez yoksa telaffuz null olur.
export function parseIncantation(incantation) {
  if (!incantation) return { words: null, pronunciation: null }

  const match = incantation.match(/^(.+?)\s*\(([^)]+)\)\s*$/)
  if (!match) return { words: incantation.trim(), pronunciation: null }

  return { words: match[1].trim(), pronunciation: match[2].trim() }
}
