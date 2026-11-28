// Seçmen Şapka testi — sorular ve puanlama.
// Her cevabın bir "house" alanı var (houses.js'teki id) → o cevap seçilince o eve 1 puan.
// Cevapların sırası her soruda farklı: "A şıkkı hep Gryffindor" olmasın.
export const QUESTIONS = [
  {
    question: 'It is your first night in the castle. Where do you wander first?',
    answers: [
      { text: 'Up the tallest tower — just to see if anyone will stop you.', house: 'gryffindor' },
      { text: 'Down toward the dungeons. Secrets keep best in the dark.', house: 'slytherin' },
      { text: 'Straight to the library, before anyone else finds the best books.', house: 'ravenclaw' },
      { text: 'To the kitchens, to thank whoever cooked the feast.', house: 'hufflepuff' },
    ],
  },
  {
    question: 'Which quality would you most like to be remembered for?',
    answers: [
      { text: 'My loyalty — I never left a friend behind.', house: 'hufflepuff' },
      { text: 'My courage — I did what was right when it was hard.', house: 'gryffindor' },
      { text: 'My wisdom — people came to me for answers.', house: 'ravenclaw' },
      { text: 'My achievements — I left a name nobody could forget.', house: 'slytherin' },
    ],
  },
  {
    question: 'A friend is blamed for something they did not do. What do you do?',
    answers: [
      { text: 'Quietly find out who really did it — and keep that knowledge for later.', house: 'slytherin' },
      { text: 'Gather the facts and prove their innocence, step by step.', house: 'ravenclaw' },
      { text: 'Stand up and defend them in front of everyone.', house: 'gryffindor' },
      { text: 'Stay by their side until the truth comes out.', house: 'hufflepuff' },
    ],
  },
  {
    question: 'Which path through the Forbidden Forest do you take?',
    answers: [
      { text: 'The moonlit trail where the stars can be read between the branches.', house: 'ravenclaw' },
      { text: 'The mossy path where a wounded creature is calling for help.', house: 'hufflepuff' },
      { text: 'The silver path that is said to lead to a forgotten treasure.', house: 'slytherin' },
      { text: 'The darkest path — the one where something is growling.', house: 'gryffindor' },
    ],
  },
  {
    question: 'Which lesson are you most looking forward to?',
    answers: [
      { text: 'Defence Against the Dark Arts.', house: 'gryffindor' },
      { text: 'Herbology, in the warm greenhouses.', house: 'hufflepuff' },
      { text: 'Potions — a single drop can change everything.', house: 'slytherin' },
      { text: 'Astronomy, high up in the tower at midnight.', house: 'ravenclaw' },
    ],
  },
  {
    question: 'The exam results are posted. What matters most to you?',
    answers: [
      { text: 'That I truly understood the subject, not just passed it.', house: 'ravenclaw' },
      { text: 'That I ranked above everyone else.', house: 'slytherin' },
      { text: 'That my whole study group made it through together.', house: 'hufflepuff' },
      { text: 'That I attempted the hardest question, even if I got it wrong.', house: 'gryffindor' },
    ],
  },
  {
    question: 'The Sorting Hat hesitates on your head. What do you whisper?',
    answers: [
      { text: '“Put me wherever my friends will be.”', house: 'hufflepuff' },
      { text: '“Put me where I can become great.”', house: 'slytherin' },
      { text: '“Put me where I can be brave.”', house: 'gryffindor' },
      { text: '“Put me where I can keep learning.”', house: 'ravenclaw' },
    ],
  },
]

// Başlangıç puanları: her ev 0
export const EMPTY_SCORES = { gryffindor: 0, slytherin: 0, ravenclaw: 0, hufflepuff: 0 }

// Kazanan evi bulur.
// 1) En yüksek puanı bul.
// 2) O puana sahip tek ev varsa → o ev.
// 3) Eşitlik varsa → berabere kalan evlerden, kullanıcının EN SON seçtiği ev kazanır
//    (cevaplar sondan başa taranır). Aynı cevaplar → her zaman aynı sonuç.
export function getWinningHouse(scores, answers) {
  const highest = Math.max(...Object.values(scores))
  const tied = Object.keys(scores).filter((house) => scores[house] === highest)

  if (tied.length === 1) return tied[0]

  const lastTiedAnswer = [...answers].reverse().find((house) => tied.includes(house))
  return lastTiedAnswer ?? tied[0]
}

// houses.js'teki mevcut bilgilerden kısa bir açıklama cümlesi kurar (yeni metin kopyalamadan).
// "Courage · Bravery · Daring" → "courage, bravery and daring"
export function describeHouse(house) {
  const traits = house.traits.split(' · ').map((trait) => trait.toLowerCase())
  const traitText = `${traits.slice(0, -1).join(', ')} and ${traits.at(-1)}`
  return `Founded by ${house.founder}, ${house.name} is the house of the ${house.animal.toLowerCase()} and the element of ${house.element.toLowerCase()}. It prizes ${traitText} above all.`
}
