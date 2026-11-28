import { useId } from 'react'
import { findHouse } from '../../data/houses'

// Görseli olmayan karakterler için özgün "boyalı portre" (saf SVG, görsel dosyası yok).
// Hem kartta (CharacterCard) hem detay sayfasında (CharacterDetailPage) kullanılır.
// - Silüet karakterin türüne göre seçilir: insan (kadın / erkek, şapkalı / şapkasız), hayalet,
//   goblin, ev cini, kuş (baykuş, anka…) veya dört ayaklı büyülü yaratık.
// - Evi biliniyorsa portre o evin renklerine boyanır.
// - Altta karakterin adının yazdığı pirinç bir isim plakası vardır.
// Renkler index.css → .portrait-ph (Nox: gece tablosu, Lumos: sepya tablo)

// ---------- Türden silüet seçimi (PotterDB'deki gerçek tür adlarına göre) ----------
const BIRD = /owl|phoenix|bird|budgerigar|raven|eagle|hippogriff|crow|parrot/i
const HUMAN_LIKE = /human|wizard|witch|muggle|squib|giant|werewolf|vampire|veela|ghost|hag|merperson|deity|poltergeist|banshee|metamorph|half/i

function pickFigure(species = '') {
  if (/goblin/i.test(species)) return 'goblin'
  if (/elf/i.test(species)) return 'elf'
  if (!species || HUMAN_LIKE.test(species)) return 'human'
  if (BIRD.test(species)) return 'bird'
  return 'beast'
}

// Aynı isim her zaman aynı küçük farkı alsın diye (şapka / sakal) basit bir sayı üretir
function nameHash(name = '') {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

// ---------- Silüetler (viewBox 120 × 160, kartın 3:4 oranı) ----------
// Tek renk dolgu (currentColor); gözler gibi "boşluklar" .portrait-ph__cut ile zemin renginde çizilir.
function HumanFigure({ female, hat, beard }) {
  return (
    <>
      {/* uzun saç (kadın) */}
      {female && !hat && <path d="M40 80c-3-30 43-30 40 0l5 34c-10-8-40-8-50 0z" />}
      {/* cübbe ve omuzlar */}
      <path d="M12 160c4-32 22-48 48-50 26 2 44 18 48 50z" />
      <path d="M52 104h16v10H52z" />
      <circle cx="60" cy="80" r="19" />
      {/* kısa saç / topuz */}
      {!female && !hat && <path d="M41 76c0-16 10-23 19-23s19 7 19 23c-5-8-12-11-19-11s-14 3-19 11z" />}
      {female && hat && <path d="M42 84c-6 14-4 26 2 32l6-30zM78 84c6 14 4 26-2 32l-6-30z" />}
      {/* sivri büyücü şapkası */}
      {hat && (
        <>
          <path d="M35 64 63 12l7 12 15 40z" />
          <ellipse cx="60" cy="64" rx="33" ry="6" />
        </>
      )}
      {beard && <path d="M46 88c2 22 8 34 14 40 6-6 12-18 14-40-8 6-20 6-28 0z" />}
      {/* yakadaki ince altın çizgi */}
      <path className="portrait-ph__trim" d="M48 112 60 136 72 112" />
    </>
  )
}

function GoblinFigure() {
  return (
    <>
      <path d="M22 160c4-28 18-42 38-44 20 2 34 16 38 44z" />
      <circle cx="60" cy="86" r="16" />
      {/* uzun, sivri kulaklar ve kanca burun */}
      <path d="M46 82 18 66l24 26zM74 82l28-16-24 26zM70 86l10 7-10 1z" />
      <circle className="portrait-ph__cut" cx="54" cy="83" r="2" />
      <circle className="portrait-ph__cut" cx="66" cy="83" r="2" />
      <path className="portrait-ph__trim" d="M50 118h20M60 118v42" />
    </>
  )
}

function ElfFigure() {
  return (
    <>
      {/* yastık kılıfından giysi */}
      <path d="M38 160l6-40c6-8 26-8 32 0l6 40z" />
      <circle cx="60" cy="92" r="17" />
      {/* iri, sarkık yarasa kulakları */}
      <path d="M45 88C30 72 12 74 6 84c12 4 26 10 40 12zM75 88c15-16 33-14 39-4-12 4-26 10-40 12z" />
      {/* kocaman yuvarlak gözler */}
      <circle className="portrait-ph__cut" cx="53" cy="90" r="5" />
      <circle className="portrait-ph__cut" cx="67" cy="90" r="5" />
      <path className="portrait-ph__trim" d="M44 132h32" />
    </>
  )
}

function BirdFigure() {
  return (
    <>
      {/* tüneğe konmuş bir baykuş */}
      <path d="M60 58c-20 0-30 18-30 40 0 24 12 40 30 40s30-16 30-40c0-22-10-40-30-40z" />
      <path d="M36 66 32 48l14 12zM84 66l4-18-14 12z" />
      <circle className="portrait-ph__cut" cx="50" cy="84" r="8" />
      <circle className="portrait-ph__cut" cx="70" cy="84" r="8" />
      <circle cx="50" cy="84" r="3" />
      <circle cx="70" cy="84" r="3" />
      <path className="portrait-ph__cut" d="M57 92l3 6 3-6z" />
      <path d="M14 140h92v5H14z" />
      <path className="portrait-ph__trim" d="M48 108c4 4 8 4 12 0 4 4 8 4 12 0M50 118c4 4 6 4 10 0 4 4 6 4 10 0" />
    </>
  )
}

function BeastFigure() {
  return (
    <>
      {/* oturan, kedi benzeri büyülü bir yaratık (kneazle, crup, niffler…) */}
      <path d="M38 160c-4-30 4-56 22-60 18 4 26 30 22 60z" />
      <circle cx="60" cy="88" r="17" />
      <path d="M46 80 42 58l16 14zM74 80l4-22-16 14z" />
      <path className="portrait-ph__tail" d="M82 150c18-2 24-18 14-30" />
      <circle className="portrait-ph__cut" cx="54" cy="88" r="2.4" />
      <circle className="portrait-ph__cut" cx="66" cy="88" r="2.4" />
    </>
  )
}

// ---------- Portre ----------
// character: { name, house, species, gender } — PotterDB'den gelen karakter (görseli olmayan)
function PortraitPlaceholder({ character = {} }) {
  const { name = '', species = '', gender = '' } = character
  const house = findHouse(character.house)
  const figure = pickFigure(species)
  const ghost = /ghost|poltergeist/i.test(species)
  const hash = nameHash(name)
  const female = /^\s*female/i.test(gender)
  // sayfada çok sayıda portre var → her birinin gölgelendirme geçişine benzersiz bir id
  const shadeId = `ph-shade-${useId().replace(/:/g, '')}`

  // evi biliniyorsa evin renkleri, değilse temanın altın / toprak tonları
  const style = house
    ? { '--ph-glow': house.colors.glow, '--ph-tint': house.colors.primary, '--ph-light': house.colors.highlight }
    : undefined

  return (
    <div
      role="img"
      data-figure={ghost ? 'ghost' : figure}
      aria-label={`Illustrated portrait of ${name || 'an unknown character'} (no photograph available)`}
      className={`portrait-ph ${house ? 'portrait-ph--house' : ''} relative flex h-full w-full items-end justify-center overflow-hidden`}
      style={style}
    >
      {/* başın arkasındaki ışık ve iç kemer süsü */}
      <span aria-hidden="true" className="portrait-ph__halo" />
      <span aria-hidden="true" className="portrait-ph__arch" />
      <svg aria-hidden="true" viewBox="0 0 24 24" className="portrait-ph__star left-[14%] top-[22%] h-2 w-2">
        <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="portrait-ph__star right-[16%] top-[30%] h-1.5 w-1.5">
        <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 120 160"
        className={`portrait-ph__figure relative h-[88%] w-full ${ghost ? 'portrait-ph__figure--ghost' : ''}`}
        preserveAspectRatio="xMidYMax meet"
        style={{ fill: `url(#${shadeId})` }}
      >
        {/* boyalı portre hissi: silüet yukarıda aydınlık, aşağıya doğru tuval rengine karışır.
            Renkler opak (index.css → .portrait-ph__shade-*) → üst üste binen parçalar birbirini göstermez. */}
        <defs>
          {/* userSpaceOnUse: geçiş tüm portre boyunca tek parça (her şekil kendi içinde ayrı solmaz) */}
          <linearGradient id={shadeId} gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="160">
            <stop offset="0" className="portrait-ph__shade-top" />
            <stop offset="0.6" className="portrait-ph__shade-top" />
            <stop offset="1" className="portrait-ph__shade-bottom" />
          </linearGradient>
        </defs>
        {figure === 'human' && <HumanFigure female={female} hat={hash % 3 === 0} beard={!female && hash % 4 === 1} />}
        {figure === 'goblin' && <GoblinFigure />}
        {figure === 'elf' && <ElfFigure />}
        {figure === 'bird' && <BirdFigure />}
        {figure === 'beast' && <BeastFigure />}
      </svg>

      {/* pirinç isim plakası (ad zaten kartta / başlıkta yazıyor → ekran okuyucuya tekrar okutulmaz) */}
      {name && (
        <span aria-hidden="true" className="portrait-ph__plaque">
          {name}
        </span>
      )}
    </div>
  )
}

export default PortraitPlaceholder
