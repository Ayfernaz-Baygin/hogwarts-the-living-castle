import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import PageTransition from '../components/layout/PageTransition'
import Footer from '../components/layout/Footer'
import Button from '../components/ui/Button'
import Ornament from '../components/ui/Ornament'
import SectionHeading from '../components/ui/SectionHeading'
import { CastleSilhouette, GreatHallWindow, HeroVideo, InteriorVideo, INTERIOR_STILL } from '../components/home/HeroScenery'

// ---------- Animasyon ayarları (variants) ----------
const ease = [0.22, 1, 0.36, 1]

// Üst öğe, çocuklarını sırayla (stagger) canlandırır
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15, delayChildren: 0.3 } },
}
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
}

// ---------- Büyülü nesnelerin çizimleri (özgün SVG) ----------
// Dört köşeli küçük yıldız (x, y: merkez, s: yarıçap) → SVG path
const star = (x, y, s) => `M${x} ${y - s}L${x + s * 0.3} ${y - s * 0.3}L${x + s} ${y}L${x + s * 0.3} ${y + s * 0.3}L${x} ${y + s}L${x - s * 0.3} ${y + s * 0.3}L${x - s} ${y}L${x - s * 0.3} ${y - s * 0.3}Z`

// İksir şişesinin cam gövdesi (dolgu, kontur ve sıvıyı kırpmak için aynı yol)
const VIAL_GLASS = 'M28.5 13h7v9.5c8.5 2.6 14.5 10.5 14.5 19.5a18 18 0 0 1-36 0c0-9 6-16.9 14.5-19.5z'
// Armalı kalkanın iç alanı (dört bina bölmesi bu yola göre kırpılır)
const CREST_FIELD = 'M32 9.5l17 5V30c0 12-7.5 20.5-17 25-9.5-4.5-17-13-17-25V14.5z'
// Altın varak geçişi: çerçeve, kalkan kenarı ve madalyon için ortak renkler
const gilt = (id) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#f6e2a8" />
    <stop offset="0.35" stopColor="#b8893c" />
    <stop offset="0.6" stopColor="#f0d48e" />
    <stop offset="1" stopColor="#6e4c1c" />
  </linearGradient>
)

// I. Büyülü portre: oval altın çerçeve, içinde hafifçe kıpırdayan, göz kırpan bir büyücü
const PortraitArt = (
  <svg viewBox="0 0 64 64" className="realm-art">
    <defs>
      {gilt('portrait-gilt')}
      <radialGradient id="portrait-canvas" cx="0.5" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#4d3c2a" />
        <stop offset="1" stopColor="#120c08" />
      </radialGradient>
      <clipPath id="portrait-clip"><ellipse cx="32" cy="33" rx="17" ry="23" /></clipPath>
    </defs>
    <ellipse cx="32" cy="33" rx="23" ry="29" fill="url(#portrait-gilt)" stroke="#3a2510" strokeWidth="0.8" />
    <ellipse cx="32" cy="33" rx="20" ry="26" fill="none" stroke="#6e4c1c" strokeWidth="1.4" strokeDasharray="1 2" />
    <ellipse cx="32" cy="33" rx="17" ry="23" fill="url(#portrait-canvas)" stroke="#3a2510" strokeWidth="0.8" />
    <g clipPath="url(#portrait-clip)">
      <g className="fx-portrait">
        <path d="M13 60c2-10 9-15 19-15s17 5 19 15z" fill="#3b2447" />
        <path d="M27 45.5l5 7 5-7" fill="none" stroke="#c9a45c" strokeWidth="1" />
        <circle cx="32" cy="36" r="6" fill="#d8b38a" />
        <path d="M26.5 38.5q5.5 11 11 0-5.5 2.5-11 0z" fill="#e9e2d2" />
        <g className="portrait-eyes" fill="#24160c">
          <circle cx="29.8" cy="35.4" r="0.8" />
          <circle cx="34.2" cy="35.4" r="0.8" />
        </g>
        <path d="M26.5 31.5L34 13.5l3.5 18z" fill="#2c1d3a" />
        <ellipse cx="32" cy="31.6" rx="10" ry="2" fill="#22162e" />
      </g>
      <path d="M19 24q4-11 13-12" fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="2" />
    </g>
    {/* çerçevedeki küçük mücevherler: kart canlanınca parlar */}
    <g className="portrait-gems" fill="#fff3c6" stroke="#8a6420" strokeWidth="0.5">
      <circle cx="32" cy="4.3" r="2.2" />
      <circle cx="9" cy="33" r="1.6" />
      <circle cx="55" cy="33" r="1.6" />
      <circle cx="32" cy="61.7" r="1.6" />
    </g>
  </svg>
)

// II. Büyü parşömeni ve asa: parşömen açılır, üzerinde kızıl rünler belirir
const ScrollArt = (
  <svg viewBox="0 0 64 64" className="realm-art">
    <defs>
      <linearGradient id="scroll-roll" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6e8c4" />
        <stop offset="0.5" stopColor="#c9a46a" />
        <stop offset="1" stopColor="#6e4a22" />
      </linearGradient>
      <linearGradient id="scroll-wand" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#2a170b" />
        <stop offset="1" stopColor="#7a5230" />
      </linearGradient>
    </defs>
    <g className="scroll-sheet">
      <path d="M13 14h38v35H13z" fill="#ead8ae" stroke="#8a6a3a" strokeWidth="0.6" />
      <g className="scroll-runes" fill="none" stroke="#8c2a32" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <path pathLength="1" d="M17 22h5m3 1.5 2-3 2 3m3-1.5h3m3-1.5 1.5 3 1.5-3m3 0v3" />
        <path pathLength="1" d="M17 30l2-2 2 2-2 2zm7 0h6m3-2v4m3-2h5m2-1.5v3" />
        <path pathLength="1" d="M17 38h4m3 1.5 2-3 2 3m4-3v3m-1.5-1.5h3m4 0h5" />
      </g>
    </g>
    <rect x="10" y="9" width="44" height="7" rx="3.5" fill="url(#scroll-roll)" stroke="#4a2e14" strokeWidth="0.6" />
    <rect className="scroll-roll-bottom" x="10" y="47" width="44" height="7" rx="3.5" fill="url(#scroll-roll)" stroke="#4a2e14" strokeWidth="0.6" />
    <g className="fx-wand">
      <path d="M9 59 52 18" stroke="url(#scroll-wand)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M9 59 19 49.5" stroke="#1e1008" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M16.5 52.5l2 2M14.5 54.5l2 2" stroke="#c9a45c" strokeWidth="0.8" />
      <circle className="wand-tip" cx="52.6" cy="17.4" r="2.3" fill="#fff4c8" />
    </g>
    <path className="fx-twinkle" d="M57 6v5M54.5 8.5h5M45 7v3M43.5 8.5h3M59 21v3M57.5 22.5h3" fill="none" stroke="#f7dc9c" strokeWidth="1" strokeLinecap="round" />
  </svg>
)

// III. Simya şişesi: cam içinde dalgalanan iksir ve yükselen kabarcıklar (duman: HTML, bkz. index.css)
const VialArt = (
  <>
    <svg viewBox="0 0 64 64" className="realm-art">
      <defs>
        <clipPath id="vial-clip"><path d={VIAL_GLASS} /></clipPath>
        <linearGradient id="vial-potion" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7be6a4" />
          <stop offset="1" stopColor="#145a32" />
        </linearGradient>
      </defs>
      <g className="fx-flask">
        <path d={VIAL_GLASS} fill="#cfeee0" fillOpacity="0.16" />
        <g clipPath="url(#vial-clip)">
          <g className="vial-level">
            <path className="vial-wave" d="M-16 38q4-3 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0V64h-88z" fill="url(#vial-potion)" />
          </g>
          <g className="vial-bubbles" fill="none" stroke="#d8ffe6" strokeWidth="0.7">
            <circle cx="26" cy="55" r="1.5" />
            <circle cx="34" cy="57" r="1" />
            <circle cx="38.5" cy="53" r="1.7" />
            <circle cx="30" cy="51" r="0.9" />
          </g>
        </g>
        <path d={VIAL_GLASS} fill="none" stroke="#7fb7a4" strokeWidth="1" />
        <path d="M19.5 37q-2 9 4 15" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />
        <rect x="26.5" y="11" width="11" height="2.6" rx="1.2" fill="#9cc9b8" />
        <path d="M28.5 4.5h7l-.8 7h-5.4z" fill="#9a6a3c" stroke="#4a2e14" strokeWidth="0.6" />
      </g>
    </svg>
    <span className="vial-smoke">
      <i /><i /><i /><i />
    </span>
  </>
)

// IV. Büyü kitabı: kapak 3B olarak açılır, sayfalar çevrilir (HTML + CSS, bkz. index.css)
const GrimoireArt = (
  <span className="grimoire fx-book">
    <span className="grimoire-back" />
    <span className="grimoire-pages" />
    <span className="grimoire-leaf" />
    <span className="grimoire-leaf" />
    <span className="grimoire-leaf" />
    <span className="grimoire-cover" />
  </span>
)

// V. Armalı kalkan: dört bina rengine bölünmüş özgün bir arma; çevresinde enerji döner
const CrestArt = (
  <>
    <span className="crest-orbit" />
    <svg viewBox="0 0 64 64" className="realm-art">
      <defs>
        {gilt('crest-gilt')}
        <clipPath id="crest-clip"><path d={CREST_FIELD} /></clipPath>
      </defs>
      <g className="fx-crest">
        <g className="crest-glow">
          <path d="M32 5l22 6.5V30c0 15-9.5 25-22 30C19.5 55 10 45 10 30V11.5z" fill="url(#crest-gilt)" stroke="#3a2510" strokeWidth="0.8" />
          <g clipPath="url(#crest-clip)">
            <rect x="14" y="9" width="18" height="21" fill="#8c1414" />
            <rect x="32" y="9" width="18" height="21" fill="#1f5a34" />
            <rect x="14" y="30" width="18" height="26" fill="#d9a62a" />
            <rect x="32" y="30" width="18" height="26" fill="#1b2d66" />
            <path className="fx-quarters" d="M32 9v47M14 30h36" stroke="#f0d48e" strokeWidth="1.8" />
          </g>
          <path d={CREST_FIELD} fill="none" stroke="#3a2510" strokeWidth="0.6" />
          <path d={`${star(23, 20, 3)}${star(41, 20, 3)}${star(23, 41, 3)}${star(41, 41, 3)}`} fill="#f6e2a8" />
          <circle cx="32" cy="30" r="5" fill="url(#crest-gilt)" stroke="#3a2510" strokeWidth="0.6" />
          <path d="M30.2 27.6v4.8M33.8 27.6v4.8M30.2 30h3.6" stroke="#3a2510" strokeWidth="1" />
        </g>
      </g>
    </svg>
  </>
)

// ---------- Keşif kartlarının verisi ----------
// Yeni bir bölüm eklemek için bu diziye bir nesne eklemek yeterli.
// shape: kartın büyülü nesne görünümü (çerçeve şekli, bkz. index.css)
// effect: kart canlanınca saçılan parçacık türü
const realms = [
  {
    to: '/characters',
    numeral: 'I',
    title: 'Characters',
    description: 'Witches, wizards and magical beings — from nervous first-years to legends of the castle.',
    glow: 'rgb(201 164 92 / 0.35)',
    shape: 'portrait', // Enchanted Portrait — işlemeli altın çerçeve
    effect: 'motes', // portrelerden süzülen altın toz zerreleri
    art: PortraitArt,
  },
  {
    to: '/spells',
    numeral: 'II',
    title: 'Spells',
    description: 'Charms, jinxes and curses — every incantation, its effect and the light it casts.',
    glow: 'rgb(140 42 50 / 0.5)',
    shape: 'scroll', // Magical Spell Scroll — eski büyü parşömeni
    effect: 'sparks', // asa ucundan saçılan kıvılcımlar
    art: ScrollArt,
  },
  {
    to: '/potions',
    numeral: 'III',
    title: 'Potions',
    description: 'Brews and elixirs from the dungeons, with their ingredients, effects and difficulty.',
    glow: 'rgb(26 71 42 / 0.7)',
    shape: 'vial', // Alchemy Vial — büyülü cam
    effect: 'bubbles', // kazandan yükselen kabarcıklar
    art: VialArt,
  },
  {
    to: '/books',
    numeral: 'IV',
    title: 'Books',
    description: 'The seven volumes that chronicle the story — summaries, chapters and release dates.',
    glow: 'rgb(148 107 45 / 0.5)',
    shape: 'grimoire', // Enchanted Grimoire — deri kaplı büyü kitabı
    effect: 'pages', // kitaptan uçuşan sayfa kırıntıları
    art: GrimoireArt,
  },
  {
    to: '/houses',
    numeral: 'V',
    title: 'Houses',
    description: 'Four houses, four founders, four ways to belong. Discover where you would be sorted.',
    glow: 'rgb(232 207 143 / 0.3)',
    shape: 'shield', // Magical Crest Shield — armalı kalkan
    effect: 'embers', // dört binanın renginde kıvılcımlar
    art: CrestArt,
  },
]

// ---------- Kart efektlerinin sabit verileri ----------
// Büyü parçacıkları: kartın içindeki başlangıç konumu (%), süzülme yönü (px), gecikme ve süre (sn).
// Sabit değerler → her açılışta aynı, dengeli bir görüntü (rastgele değil).
const FX_PARTICLES = [
  { x: 14, y: 82, dx: -14, dy: -46, delay: 0, duration: 2.6 },
  { x: 30, y: 90, dx: 18, dy: -38, delay: 0.7, duration: 3.1 },
  { x: 47, y: 76, dx: -8, dy: -52, delay: 1.4, duration: 2.8 },
  { x: 63, y: 88, dx: 22, dy: -44, delay: 0.35, duration: 3.3 },
  { x: 78, y: 80, dx: -20, dy: -36, delay: 1.1, duration: 2.5 },
  { x: 90, y: 92, dx: 10, dy: -50, delay: 1.8, duration: 3 },
  { x: 22, y: 64, dx: 26, dy: -30, delay: 2.2, duration: 2.7 },
  { x: 70, y: 60, dx: -24, dy: -34, delay: 0.95, duration: 2.9 },
  { x: 38, y: 70, dx: 12, dy: -58, delay: 0.25, duration: 2.4 },
  { x: 56, y: 94, dx: -16, dy: -48, delay: 1.6, duration: 3.2 },
  { x: 8, y: 50, dx: 20, dy: -40, delay: 1.25, duration: 2.6 },
  { x: 95, y: 66, dx: -18, dy: -46, delay: 0.55, duration: 3 },
]
// Büyülü duman: kartın üst kenarından ve yanlarından yükselip dağılan yarı saydam bulutlar
// x, y: başlangıç (%, kart kenarına göre), dx: yana kayma (px), size: bulut çapı (px)
const FX_SMOKE = [
  { x: 10, y: 4, dx: -22, size: 120, delay: 0, duration: 3.2 },
  { x: 30, y: -2, dx: 12, size: 140, delay: 0.6, duration: 3.6 },
  { x: 52, y: 2, dx: -8, size: 130, delay: 1.2, duration: 3.4 },
  { x: 74, y: -1, dx: 16, size: 145, delay: 0.3, duration: 3.8 },
  { x: 92, y: 5, dx: 26, size: 120, delay: 0.9, duration: 3.3 },
  { x: -2, y: 40, dx: -30, size: 110, delay: 1.5, duration: 3.5 },
  { x: 102, y: 44, dx: 30, size: 110, delay: 0.45, duration: 3.7 },
  { x: -1, y: 76, dx: -26, size: 95, delay: 2, duration: 3.2 },
  { x: 101, y: 80, dx: 26, size: 95, delay: 1.7, duration: 3.4 },
  { x: 42, y: 8, dx: 0, size: 160, delay: 2.3, duration: 4 },
]
// Spells kartındaki kısa büyü patlaması: kart kenarından dışa fırlayan ışık çizgileri (yön: derece)
const SPELL_SHARDS = [
  { x: 50, y: 0, angle: -90 }, { x: 88, y: 4, angle: -55 }, { x: 100, y: 35, angle: -15 },
  { x: 100, y: 72, angle: 20 }, { x: 84, y: 100, angle: 60 }, { x: 46, y: 100, angle: 92 },
  { x: 10, y: 98, angle: 125 }, { x: 0, y: 64, angle: 165 }, { x: 0, y: 26, angle: 200 }, { x: 14, y: 2, angle: 235 },
]
// Asanın etrafında dönen büyü sembolleri (yıldız, hilal, rün çizgisi, nokta) — bir çember üzerinde
const RUNES = [
  'M0 -4 1 -1 4 0 1 1 0 4 -1 1 -4 0 -1 -1Z',      // yıldız
  'M2.5 -3.2a4 4 0 1 0 0 6.4 3 3 0 1 1 0-6.4Z',     // hilal
  'M-3 3 0 -3.5 3 3M-1.8 0.8h3.6',                // rün (A biçimi)
  'M0 -3.5V3.5M-2.6 -1.2 2.6 1.2M-2.6 1.2 2.6 -1.2', // rün (yıldız çizgisi)
]
// Kısa parıltılar: kart etkinleşince bir kez belirip sönen dört küçük yıldız
const FX_SPARKLES = [
  { x: 84, y: 14, delay: 0 },
  { x: 18, y: 9, delay: 0.18 },
  { x: 93, y: 46, delay: 0.32 },
  { x: 36, y: 22, delay: 0.46 },
]

// Kapanış sahnesindeki yavaşça parlayıp sönen küçük yıldızlar: konum (%), boyut (px), gecikme (sn)
const CLOSING_STARS = [
  { x: 12, y: 18, size: 10, delay: 0 }, { x: 24, y: 64, size: 7, delay: 1.6 },
  { x: 33, y: 10, size: 8, delay: 3.1 }, { x: 70, y: 14, size: 9, delay: 0.8 },
  { x: 82, y: 40, size: 11, delay: 2.4 }, { x: 88, y: 72, size: 7, delay: 4 },
  { x: 8, y: 46, size: 8, delay: 3.6 }, { x: 60, y: 84, size: 6, delay: 1.2 },
  { x: 46, y: 6, size: 7, delay: 4.6 }, { x: 18, y: 86, size: 9, delay: 2 },
]

// Dumbledore alıntısı (metin değişmedi). Harfler tek tek belirsin diye harflere bölünür;
// her harfin sırası (index) CSS'te gecikme olarak kullanılır.
const QUOTE = '“Happiness can be found, even in the darkest of times, if one only remembers to turn on the light.”'
let letterCount = 0
const QUOTE_WORDS = QUOTE.split(' ').map((word) => [...word].map((char) => ({ char, index: letterCount++ })))
const QUOTE_LETTER_COUNT = letterCount
const LETTER_STEP = 0.028 // iki harf arasındaki gecikme (sn) — index.css'teki 28ms ile aynı
// Zamanlama (sn): 0 Dumbledore belirir · 0.6 asa ucu parlar · 1.0 ışık izi akar · 1.6 bulut büyür
const SPEAK_DELAY = 2.5   // bulut oluştuktan sonra söz başlar — index.css'teki gecikmelerle uyumlu
// Asa ucunun kesilmiş fotoğraftaki konumu (% — dumbledore-cutout.png, 807 × 1262 piksel)
const WAND_TIP = { x: 99.13, y: 24.09 }
// Asa ucunun çevresinde süzülen küçük kıvılcımlar: hedef kayma (px) ve gecikme (sn, asa yandıktan sonra)
const WAND_SPARKS = [
  { x: 18, y: -22, delay: 0 }, { x: 26, y: 10, delay: 0.5 }, { x: -6, y: -28, delay: 1.1 },
  { x: 30, y: -6, delay: 1.6 }, { x: 10, y: 24, delay: 2.1 }, { x: -14, y: 14, delay: 2.6 },
]
// Alıntının çevresindeki kıvılcımlar: konum (% — çerçeveye göre), gecikme (sn)
const QUOTE_GLINTS = [
  { x: 6, y: 22, delay: 0.4 }, { x: 93, y: 30, delay: 1.7 }, { x: 14, y: 78, delay: 2.9 },
  { x: 86, y: 74, delay: 0.9 }, { x: 50, y: 8, delay: 3.6 },
]

// ---------- Tek bir keşif kartı ----------
// realm ve index prop olarak gelir; kartın tamamı bir Link'tir.
// "active": fare üzerindeyken, dokunulurken (mobil) ya da klavyeyle odaklanınca true olur.
// Tüm efektler bu tek duruma bağlıdır (data-active) → fare, dokunma ve klavye aynı deneyimi alır.
function RealmCard({ realm, index }) {
  const [active, setActive] = useState(false)
  const touchTimer = useRef(null)

  // Işığın ve kartın eğiminin fareyi/parmağı takip etmesi: konum CSS değişkenlerine yazılır.
  // --mx/--my: piksel konum (ışık), --tx/--ty: -0.5 … 0.5 arası oran (eğim yönü).
  // State değil → fare her kıpırdadığında React yeniden render etmez.
  const moveLight = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const style = event.currentTarget.style
    style.setProperty('--mx', `${x}px`)
    style.setProperty('--my', `${y}px`)
    style.setProperty('--tx', (x / rect.width - 0.5).toFixed(3))
    style.setProperty('--ty', (y / rect.height - 0.5).toFixed(3))
  }

  const handlePointerEnter = (event) => {
    clearTimeout(touchTimer.current)
    moveLight(event)
    setActive(true)
  }

  // Dokunmatik ekranda parmak kalkınca efekt hemen kaybolmasın, kısa bir süre sonra sönsün
  const handlePointerLeave = (event) => {
    if (event.pointerType === 'mouse') setActive(false)
    else touchTimer.current = setTimeout(() => setActive(false), 700)
  }

  // Klavye ile (Tab) gelindiğinde de kart canlansın; fare tıklamasıyla gelen odak sayılmaz
  const handleFocus = (event) => {
    if (event.currentTarget.matches(':focus-visible')) setActive(true)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: index * 0.08, ease }}
      // realm-slot: kartın dışına taşan efektler (duman, Spells patlaması) bu kutuya göre konumlanır
      data-active={active}
      className={`realm-slot realm-slot--${realm.effect} relative w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]`}
    >
      <Link
        to={realm.to}
        data-active={active}
        onPointerEnter={handlePointerEnter}
        onPointerMove={moveLight}
        onPointerLeave={handlePointerLeave}
        onFocus={handleFocus}
        onBlur={() => setActive(false)}
        // kartın yükselmesi ve fareye doğru eğilmesi index.css'te (.realm-card[data-active])
        className={`realm-card realm-card--${realm.effect} realm-card--${realm.shape} panel group relative flex h-full flex-col overflow-hidden p-7 data-[active=true]:border-gold/60 data-[active=true]:shadow-[0_0_60px_-8px_var(--glow-card)]`}
      >
        {/* kartın büyülü nesne görünümü: altın çerçeve, parşömen, cam, deri kapak veya kalkan (bkz. index.css) */}
        <span aria-hidden="true" className="realm-frame" />

        {/* kartın üstünden yayılan renkli ışık */}
        <span
          aria-hidden="true"
          className="realm-glow pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-data-[active=true]:opacity-100"
          style={{ background: realm.glow }}
        />

        {/* fareyi takip eden yumuşak ışık + kenarda o noktada parlayan altın çerçeve (bkz. index.css) */}
        <span aria-hidden="true" className="realm-light" />
        <span aria-hidden="true" className="realm-edge" />

        {/* büyü parçacıkları ve kısa parıltılar — türü karta göre değişir (realm.effect) */}
        <span aria-hidden="true" className="realm-fx">
          {FX_PARTICLES.map((p, i) => (
            <i
              key={i}
              style={{ left: `${p.x}%`, top: `${p.y}%`, '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }}
            />
          ))}
        </span>
        <span aria-hidden="true" className="realm-sparkles">
          {FX_SPARKLES.map((s, i) => (
            <svg key={i} viewBox="0 0 24 24" style={{ left: `${s.x}%`, top: `${s.y}%`, animationDelay: `${s.delay}s` }}>
              <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
            </svg>
          ))}
        </span>

        {/* Yalnızca Spells: asanın etrafında enerji halkaları, dönen semboller ve kısa bir ışık patlaması */}
        {realm.effect === 'sparks' && (
          <span aria-hidden="true" className="spell-energy">
            <span className="spell-flash" />
            <i className="spell-ring" />
            <i className="spell-ring" />
            <i className="spell-ring" />
            <svg className="spell-runes" viewBox="-66 -66 132 132">
              {Array.from({ length: 8 }, (_, i) => {
                const angle = (i / 8) * Math.PI * 2
                return (
                  <path
                    key={i}
                    d={RUNES[i % RUNES.length]}
                    transform={`translate(${(Math.cos(angle) * 54).toFixed(1)} ${(Math.sin(angle) * 54).toFixed(1)})`}
                  />
                )
              })}
            </svg>
          </span>
        )}

        <div className="relative flex items-start justify-between">
          {/* büyülü nesne: kart canlanınca kartın içinden yükselir ve kendi animasyonunu oynatır */}
          <span aria-hidden="true" className={`realm-object realm-object--${realm.shape}`}>
            {realm.art}
          </span>
          <span className="font-display text-sm tracking-[0.3em] text-gold/40">{realm.numeral}</span>
        </div>

        <h3 className="relative mt-6 text-2xl text-parchment transition-colors duration-300 group-data-[active=true]:text-gold-light">
          {realm.title}
        </h3>
        <p className="relative mt-2 flex-1 text-mist">{realm.description}</p>

        <span className="relative mt-6 inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.25em] text-gold">
          Explore
          <span aria-hidden="true" className="transition-transform duration-300 group-data-[active=true]:translate-x-1.5">→</span>
        </span>

        {/* alttaki altın çizgi soldan sağa uzar */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-linear-to-r from-transparent via-gold to-transparent transition-transform duration-500 group-data-[active=true]:scale-x-100"
        />
      </Link>

      {/* kartın kenarlarından ve üstünden yükselip dağılan büyülü duman (kartın dışına taşabilir) */}
      <span aria-hidden="true" className="realm-smoke">
        {FX_SMOKE.map((s, i) => (
          <i
            key={i}
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, '--dx': `${s.dx}px`, animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }}
          />
        ))}
      </span>

      {/* Spells: kart etkinleşince çevresinde bir kez patlayan büyü halkası ve ışık çizgileri */}
      {realm.effect === 'sparks' && (
        <span aria-hidden="true" className="spell-burst">
          {SPELL_SHARDS.map((s, i) => (
            <i key={i} style={{ left: `${s.x}%`, top: `${s.y}%`, '--angle': `${s.angle}deg` }} />
          ))}
        </span>
      )}
    </motion.div>
  )
}

// ---------- Ana sayfa ----------
function Home() {
  const heroRef = useRef(null)     // hero bölümü (kaydırma efekti için)
  const exploreRef = useRef(null)  // keşif bölümü (CTA buraya kaydırır)
  const reduceMotion = useReducedMotion() // kullanıcı "hareketi azalt" seçtiyse true

  // Arka plan videosu
  const [videoFailed, setVideoFailed] = useState(false) // video yüklenemedi → SVG sahnesi gösterilir
  // "Veri tasarrufu" açıksa video indirilmez (desteklemeyen tarayıcılarda false)
  const [saveData] = useState(() => navigator.connection?.saveData === true)
  const videoStill = reduceMotion || saveData // yalnızca videonun ilk karesi gösterilir

  // Parallax: hero kaydırıldıkça katmanlar farklı hızlarda hareket eder → derinlik hissi
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const windowY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 160])  // en uzak katman (video / pencere)
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 90])
  const castleY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 40])   // en yakın katman
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  // Şatonun içi (2. ve 3. sahne)
  const [interiorFailed, setInteriorFailed] = useState(false) // video yüklenemedi → koridor görseli
  // Yaklaşma: bölüm ekrana girerken karanlıktan aydınlanır ve kamera kapılara doğru "yürür" (büyükten normale)
  const { scrollYProgress: approach } = useScroll({ target: exploreRef, offset: ['start end', 'start start'] })
  const stageOpacity = useTransform(approach, [0, 0.75], [0.15, 1])
  const stageScale = useTransform(approach, [0, 1], [reduceMotion ? 1 : 1.18, 1])
  // Koridorda ilerledikçe (başlık ve kartlar gelince) video okunabilirlik için biraz daha kararır
  const { scrollYProgress: inside } = useScroll({ target: exploreRef, offset: ['start start', 'end end'] })
  const veilOpacity = useTransform(inside, [0.12, 0.4], [0, 1])

  // CTA'ya tıklanınca keşif bölümüne yumuşakça kaydır
  const scrollToExplore = () => {
    exploreRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <PageTransition>
      {/* ================= HERO =================
          -mt-20 pt-20: hero şeffaf navbar'ın altına kadar uzanır
          palette-nox: sahne iki temada da gece → hero içindeki yazılar her zaman açık renkli (Nox) kalır */}
      <section
        ref={heroRef}
        className="home-hero palette-nox relative -mt-20 flex min-h-svh items-center justify-center overflow-hidden bg-ink px-4 pt-20"
      >
        {videoFailed ? (
          <>
            {/* YEDEK SAHNE (video yüklenemezse) — Büyük Salon penceresi + kale silüeti */}
            <motion.div
              style={{ y: windowY }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 flex justify-center"
            >
              <GreatHallWindow className="h-[85svh] max-h-[52rem] w-auto opacity-70" />
            </motion.div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_0%,rgb(232_207_143_/_0.12),transparent_70%),radial-gradient(ellipse_70%_45%_at_50%_100%,rgb(107_29_36_/_0.35),transparent_70%)]"
            />
            <motion.div style={{ y: castleY }} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0">
              <CastleSilhouette className="h-44 w-full sm:h-60 lg:h-72" />
            </motion.div>
          </>
        ) : (
          <>
            {/* Katman 1 — gece kale videosu (en arkada, kaydırınca yavaşça kayar) */}
            <motion.div style={{ y: windowY }} className="pointer-events-none absolute inset-0">
              <HeroVideo still={videoStill} onError={() => setVideoFailed(true)} />
            </motion.div>
            {/* Katman 2 — okunabilirlik için koyu örtü (+ Lumos'ta sıcak amber ton), bkz. index.css */}
            <div aria-hidden="true" className="hero-video-overlay pointer-events-none absolute inset-0" />
          </>
        )}

        {/* Katman 3 — başlığın arkasında titreyen mum ışığı */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[42%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-3xl animate-flicker sm:h-[30rem] sm:w-[30rem]"
        />

        {/* alt kenar karanlığa iner → hemen altındaki şato kapılarının sahnesine kesintisiz bağlanır
            (palette-nox içinde "ink" iki temada da gece siyahıdır) */}
        <div aria-hidden="true" className="hero-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-ink to-transparent" />

        {/* İçerik */}
        <motion.div
          style={{ y: contentY, opacity: contentOpacity }}
          className="relative z-10 mx-auto max-w-4xl pb-24 text-center sm:pb-32"
        >
          <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col items-center">
            <motion.p
              variants={item}
              className="font-display text-[0.6rem] uppercase tracking-[0.4em] text-gold/80 sm:text-xs"
            >
              Hogwarts School of Witchcraft &amp; Wizardry
            </motion.p>

            <motion.h1
              variants={item}
              className="mt-6 pb-2 text-4xl font-bold leading-[1.1] text-gilded drop-shadow-[0_4px_30px_var(--title-shadow)] sm:text-6xl lg:text-7xl"
            >
              The Wizarding World
              <span className="block">Awaits</span>
            </motion.h1>

            <motion.div variants={item}>
              <Ornament className="my-7" />
            </motion.div>

            <motion.p variants={item} className="max-w-xl text-lg italic text-parchment/75 sm:text-xl">
              Step through the great oak doors. Candles drift beneath an enchanted ceiling, portraits
              whisper in the corridors, and every staircase leads somewhere new.
            </motion.p>

            <motion.div variants={item} className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Button onClick={scrollToExplore}>Enter the Wizarding World</Button>
              <Button to="/houses" variant="ghost">
                Meet the Houses
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* aşağı kaydır ipucu */}
        <button
          type="button"
          onClick={scrollToExplore}
          className="absolute bottom-6 z-10 font-display text-[0.6rem] uppercase tracking-[0.35em] text-mist transition-colors hover:text-gold-light"
        >
          Scroll
          <span className="mx-auto mt-2 block h-8 w-px bg-linear-to-b from-gold/70 to-transparent" />
        </button>
      </section>

      {/* ================= ŞATONUN İÇİ + KEŞİF BÖLÜMÜ =================
          Sahne (video) ekrana yapışık (sticky) kalır, içerik onun üstünden kayar:
          2. sahne — ilk ekran boyunca yalnızca kapılar açılır, yazı/kart yok
          3. sahne — kamera koridora girince başlık, ardından kartlar belirir */}
      <section ref={exploreRef} id="explore" className="relative">
        {/* palette-nox + bg-ink: sahne iki temada da gece; video gelmeden önce zemin koyu kalır */}
        <div aria-hidden="true" className="palette-nox sticky top-0 h-svh overflow-hidden bg-ink">
          <motion.div style={{ opacity: stageOpacity, scale: stageScale }} className="absolute inset-0">
            {interiorFailed ? (
              // video yüklenemezse: koridor görseli (o da yoksa koyu zemin)
              <img src={INTERIOR_STILL} alt="" className="h-full w-full object-cover" />
            ) : (
              <InteriorVideo still={videoStill} onError={() => setInteriorFailed(true)} />
            )}
          </motion.div>
          {/* sinematik örtü: üstte hero'dan gelen karanlık, kenarlarda vinyet (bkz. index.css) */}
          <div className="interior-overlay absolute inset-0" />
          {/* kartlar gelince biraz daha koyulaşan örtü */}
          <motion.div style={{ opacity: veilOpacity }} className="interior-veil absolute inset-0" />
        </div>

        {/* bölümün sonu sayfanın kendi zeminine (Lumos'ta parşömen) yumuşakça bağlanır */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-(--page-bg) to-transparent" />

        {/* mt-[-100svh]: içerik sahnenin üstünden kayar */}
        <div className="relative mt-[-100svh]">
          {/* 2. sahne: kapıların açıldığı boş alan */}
          <div className="h-[110svh]" />

          <div className="mx-auto max-w-6xl px-4 pb-40 sm:px-6">
            {/* başlık iki temada da gece renklerinde (videonun üstünde okunur), yumuşakça belirir */}
            <motion.div
              initial={{ opacity: 0, y: 30, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: '0px 0px -15% 0px' }}
              transition={{ duration: 1.1, ease }}
              className="interior-heading palette-nox relative"
            >
              <SectionHeading eyebrow="Explore the Castle" title="Choose Your Path">
                Five wings of the castle stand open. Each holds its own secrets — where will you wander first?
              </SectionHeading>
            </motion.div>

            {/* flex-wrap + justify-center: 5 kart 3+2 düzeninde ortalanır.
                interior-cards: arkalarında okunabilirlik için hafif koyu bir gölge (bkz. index.css) */}
            <div className="interior-cards relative flex flex-wrap justify-center gap-6">
              {realms.map((realm, index) => (
                <RealmCard key={realm.to} realm={realm} index={index} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <ClosingScene />
    </PageTransition>
  )
}

// ---------- Kapanış sahnesi: Dumbledore + asasından çıkan söz + footer bilgileri (100svh) ----------
// Arkada Büyük Salon'un kemerli vitray penceresi, altın ışık, hafif sis ve yıldızlar.
// Ekrana girince sırayla: Dumbledore belirir → asa ucu parlar → ışık izi sağa (telefonda aşağı) akar →
// iz büyüyüp yarı saydam büyülü bir buluta dönüşür → söz harf harf belirir → ad parlar.
// Sonra asa ucunda hafif ışık ve küçük kıvılcımlar sürer. Tüm animasyonlar CSS'te (.closing-*, .wand-*);
// sahne ekranda değilken duraklatılır (data-onscreen).
function ClosingScene() {
  const sceneRef = useRef(null)
  const visible = useInView(sceneRef, { once: true, margin: '0px 0px -20% 0px' }) // animasyon bir kez başlar
  const onScreen = useInView(sceneRef) // şu an ekranda mı? (değilse tüm animasyonlar duraklar)

  return (
    <section
      ref={sceneRef}
      data-visible={visible}
      data-onscreen={onScreen}
      className="closing-scene relative flex min-h-svh w-full flex-col overflow-hidden px-4 sm:px-6"
      // söz, ışık bulutu oluştuktan sonra başlar (SPEAK_DELAY); ad en sonda parlar
      style={{ '--speak-delay': `${SPEAK_DELAY}s`, '--name-delay': `${SPEAK_DELAY + QUOTE_LETTER_COUNT * LETTER_STEP + 0.5}s` }}
    >
      <div aria-hidden="true" className="closing-backdrop pointer-events-none absolute inset-0">
        <div className="closing-glow" />
        {/* pencere: renkli cam (CSS) + taş çerçeve çizgileri (SVG) aynı boyutta üst üste */}
        <div className="closing-window">
          <div className="closing-glass" />
          <GreatHallWindow className="h-full w-full" />
        </div>
        <div className="closing-mist" />
        <div className="closing-mist closing-mist--far" />
        {CLOSING_STARS.map((s, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="closing-star"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
          >
            <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
          </svg>
        ))}
      </div>

      {/* üst kısım: solda (telefonda üstte) Dumbledore, sağda (telefonda altta) asasından çıkan söz */}
      <div className="relative flex flex-1 items-center justify-center pb-4 pt-22 sm:pb-8 sm:pt-24">
        <div
          className="closing-stage flex w-full max-w-6xl flex-col lg:flex-row lg:items-start lg:justify-center"
          // asa ucunun fotoğraftaki konumu → ışık, iz ve bulut buradan hizalanır (index.css)
          style={{ '--tip-x': `${WAND_TIP.x}%`, '--tip-y': WAND_TIP.y / 100 }}
        >
          <div className="closing-wizard relative shrink-0">
            <img
              src="/images/dumbledore-cutout.png"
              alt="Albus Dumbledore raising his wand"
              width={807}
              height={1262}
              loading="lazy"
              decoding="async"
              className="closing-wizard__img h-full w-full"
            />
            {/* asa ucundaki altın ışık ve çevresinde dolaşan küçük kıvılcımlar */}
            <span aria-hidden="true" className="wand-glow" />
            <span aria-hidden="true" className="wand-sparks">
              {WAND_SPARKS.map((s, i) => (
                <i key={i} style={{ '--sx': `${s.x}px`, '--sy': `${s.y}px`, animationDelay: `${1.4 + s.delay}s` }} />
              ))}
            </span>
            {/* asadan buluta akan ışık izi: geniş ekranda sağa, telefonda aşağıya kıvrılır */}
            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="wand-trail wand-trail--wide hidden lg:block">
              <path pathLength="1" d="M0 50C25 15 60 85 100 50" vectorEffect="non-scaling-stroke" className="wand-trail__glow" />
              <path pathLength="1" d="M0 50C25 15 60 85 100 50" vectorEffect="non-scaling-stroke" className="wand-trail__spark" />
            </svg>
            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="wand-trail wand-trail--tall lg:hidden">
              <path pathLength="1" d="M0 2C60 0 95 30 80 100" vectorEffect="non-scaling-stroke" className="wand-trail__glow" />
              <path pathLength="1" d="M0 2C60 0 95 30 80 100" vectorEffect="non-scaling-stroke" className="wand-trail__spark" />
            </svg>
          </div>

          {/* ışık izinin dönüştüğü yarı saydam büyülü bulut: söz burada harf harf belirir */}
          <figure className="closing-quote relative w-full max-w-xl px-7 py-9 text-center sm:px-12 sm:py-12">
            {/* bulutun içinden geçen yumuşak ışık bandı */}
            <span aria-hidden="true" className="closing-sheen" />
            {/* yazının çevresinde parlayıp sönen küçük altın kıvılcımlar */}
            {QUOTE_GLINTS.map((g, i) => (
              <svg
                key={i}
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="closing-glint"
                style={{ left: `${g.x}%`, top: `${g.y}%`, animationDelay: `${g.delay}s` }}
              >
                <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
              </svg>
            ))}

            <Ornament />
            <blockquote className="mt-5 text-[1.35rem] italic leading-snug text-parchment sm:text-3xl sm:leading-snug lg:text-[2.1rem]">
              {/* ekran okuyucu metni bir bütün olarak okur; harf harf animasyon yalnızca görsel */}
              <span className="sr-only">{QUOTE}</span>
              <span aria-hidden="true">
                {QUOTE_WORDS.map((letters, w) => (
                  <span key={w}>
                    {/* kelime satır sonunda bölünmesin */}
                    <span className="whitespace-nowrap">
                      {letters.map(({ char, index }) => (
                        <span key={index} className="closing-letter" style={{ '--i': index }}>
                          {char}
                        </span>
                      ))}
                    </span>
                    {w < QUOTE_WORDS.length - 1 && ' '}
                  </span>
                ))}
              </span>
            </blockquote>
            <figcaption className="closing-name mt-6 font-display text-xs uppercase tracking-[0.45em] text-gold sm:text-sm">
              Albus Dumbledore
            </figcaption>
          </figure>
        </div>
      </div>

      {/* alt kısım: footer bilgileri (arma, slogan, açıklama) aynı ekranda */}
      <Footer embedded />
    </section>
  )
}

export default Home
