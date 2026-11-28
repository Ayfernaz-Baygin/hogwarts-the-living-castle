// Hogwarts evleri — yerel (statik) veri.
// Tailwind sınıflarını burada TAM metin olarak yazıyoruz;
// Tailwind dinamik birleştirilmiş sınıf adlarını (örn. `bg-${x}`) göremez.
//
// colors — ev sayfalarının tasarım renkleri (inline style ile kullanılır):
//   primary / accent : index.css'teki tema renkleriyle aynı (örn. --color-gryffindor)
//   glow             : arka plan ışığı için biraz daha parlak ton
//   highlight        : koyu zemin üzerinde okunaklı yazı/ışık rengi
// colorNames — evin renklerinin adı (Stage 10 tasarım notlarından)
export const houses = [
  {
    id: 'gryffindor',
    name: 'Gryffindor',
    founder: 'Godric Gryffindor',
    animal: 'Lion',
    element: 'Fire',
    traits: 'Courage · Bravery · Daring',
    gradient: 'from-gryffindor to-gryffindor-accent',
    accentText: 'text-gryffindor-accent',
    colors: { primary: '#7f0909', accent: '#d3a625', glow: '#a3171b', highlight: '#e6b94a' },
    colorNames: 'Red & Gold',
  },
  {
    id: 'slytherin',
    name: 'Slytherin',
    founder: 'Salazar Slytherin',
    animal: 'Serpent',
    element: 'Water',
    traits: 'Ambition · Cunning · Resourcefulness',
    gradient: 'from-slytherin to-slytherin-accent',
    accentText: 'text-slytherin-accent',
    colors: { primary: '#1a472a', accent: '#aaaaaa', glow: '#1f6b3c', highlight: '#cfd5d9' },
    colorNames: 'Emerald & Silver',
  },
  {
    id: 'ravenclaw',
    name: 'Ravenclaw',
    founder: 'Rowena Ravenclaw',
    animal: 'Eagle',
    element: 'Air',
    traits: 'Wisdom · Wit · Learning',
    gradient: 'from-ravenclaw to-ravenclaw-accent',
    accentText: 'text-ravenclaw-accent',
    colors: { primary: '#0e1a40', accent: '#946b2d', glow: '#2a4f9e', highlight: '#d0a166' },
    colorNames: 'Blue & Bronze',
  },
  {
    id: 'hufflepuff',
    name: 'Hufflepuff',
    founder: 'Helga Hufflepuff',
    animal: 'Badger',
    element: 'Earth',
    traits: 'Loyalty · Patience · Kindness',
    gradient: 'from-hufflepuff-accent to-hufflepuff',
    accentText: 'text-hufflepuff',
    colors: { primary: '#ecb939', accent: '#372e29', glow: '#b8891c', highlight: '#f0c84e' },
    colorNames: 'Yellow & Black',
  },
]

// API'deki ev metninden yerel ev verisini bulur (renkler için).
// API bazen "Gryffindor (possibly)" gibi değerler döndürür → başlangıcına bakıyoruz.
export function findHouse(houseName) {
  if (!houseName) return null
  const lower = houseName.toLowerCase()
  return houses.find((house) => lower.startsWith(house.id)) ?? null
}

// URL'deki id'den evi bulur: /houses/gryffindor → Gryffindor. Bulunamazsa null.
export function findHouseById(id) {
  if (!id) return null
  return houses.find((house) => house.id === id.toLowerCase()) ?? null
}

// Ev sayfalarında CSS değişkenleri olarak kullanılan renkler
// (index.css → .hall-banner, .door, .room)
export function houseStyle(house) {
  return {
    '--house': house.colors.glow,
    '--house-highlight': house.colors.highlight,
  }
}
