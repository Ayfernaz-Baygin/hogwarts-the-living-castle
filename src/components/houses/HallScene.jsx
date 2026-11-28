import { houses } from '../../data/houses'
import { houseCrestImage } from '../../data/housePortraits'

// =========================================================
// HallScene — Houses ana sayfasındaki Büyük Salon'un mimarisi ve ışığı (yalnızca süs → aria-hidden)
//
//   mimari (tek SVG, sabit): taş duvar ve blok derzleri, tonoz kaburgaları, yüksek sivri pencereler,
//                            sütunlar, perspektifli taş döşeme
//   ışık: pencerelerden süzülen yumuşak ay ışığı (sabit), iki meşale (alev titrer), süzülen mumlar, toz
//   büyülü zemin: kapıların önünde, yere yatırılmış daire — dört evin arması ve ev adları
//
// Sürekli animasyonlar küçük öğelerde ve yalnızca transform / opacity ile (akıcı kalsın diye).
// Görünüm: index.css → "HOUSES — THE GREAT HALL"
// =========================================================

// Süzülen mumlar: x / y (%), ölçek, gecikme
const CANDLES = [
  { x: 21, y: 16, scale: 0.8, delay: '0s' },
  { x: 30, y: 9, scale: 0.6, delay: '-2.4s' },
  { x: 39, y: 18, scale: 0.5, delay: '-4.1s' },
  { x: 61, y: 15, scale: 0.55, delay: '-1.3s' },
  { x: 70, y: 8, scale: 0.65, delay: '-3.3s' },
  { x: 79, y: 17, scale: 0.8, delay: '-5s' },
]
const MOTES = Array.from({ length: 12 }, (_, i) => ({ x: 10 + ((i * 41) % 80), y: 20 + ((i * 29) % 55), d: (i % 6) * -2.4 }))

// Yüksek pencereler: x merkezi, genişlik, üst, yükseklik (SVG birimi, 1440 × 900)
// (menünün altından başlar: üst 90 birim menüye kalır)
const WINDOWS = [
  { x: 470, w: 56, top: 120, h: 190 },
  { x: 600, w: 66, top: 104, h: 220 },
  { x: 720, w: 76, top: 96, h: 240 },
  { x: 840, w: 66, top: 104, h: 220 },
  { x: 970, w: 56, top: 120, h: 190 },
]
// sivri pencere yolu: dikdörtgen gövde + iki yaydan oluşan sivri tepe
const lancet = ({ x, w, top, h }) => {
  const half = w / 2
  const spring = top + w * 0.9
  return `M ${x - half} ${top + h} V ${spring} A ${w} ${w} 0 0 1 ${x} ${top} A ${w} ${w} 0 0 1 ${x + half} ${spring} V ${top + h} Z`
}
// taş döşeme: kaçış noktasına (720, 560) doğru daralan çizgiler
const FLOOR_RAYS = Array.from({ length: 15 }, (_, i) => -560 + i * 180)
  .map((bottom) => `M 720 560 L ${bottom} 900`)
  .join(' ')

function HallScene() {
  return (
    <div className="hall-scene" aria-hidden="true">
      <svg className="hall-architecture" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="hall-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="hall-architecture__wall-top" />
            <stop offset="1" className="hall-architecture__wall-low" />
          </linearGradient>
          <linearGradient id="hall-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="hall-architecture__floor-far" />
            <stop offset="1" className="hall-architecture__floor-near" />
          </linearGradient>
          <linearGradient id="hall-glass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="hall-architecture__glass-top" />
            <stop offset="1" className="hall-architecture__glass-low" />
          </linearGradient>
          <linearGradient id="hall-pillar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" className="hall-architecture__pillar-dark" />
            <stop offset="0.45" className="hall-architecture__pillar-lit" />
            <stop offset="1" className="hall-architecture__pillar-dark" />
          </linearGradient>
          {/* taş bloklar: iki sıra, her sıra yarım blok kaydırılmış */}
          <pattern id="hall-ashlar" width="120" height="56" patternUnits="userSpaceOnUse">
            <path d="M 0 0.5 H 120 M 0 28.5 H 120 M 0.5 0 V 28 M 60.5 28 V 56" className="hall-architecture__joint" />
          </pattern>
        </defs>

        {/* arka duvar ve taş blokları */}
        <rect width="1440" height="600" fill="url(#hall-wall)" />
        <rect width="1440" height="600" fill="url(#hall-ashlar)" />

        {/* yüksek sivri pencereler: soluk ay ışığı, ortada bir dikme ve bir kayıt */}
        {WINDOWS.map((win) => (
          <g key={win.x} className="hall-architecture__window">
            <path d={lancet({ ...win, x: win.x, w: win.w + 14, top: win.top - 8, h: win.h + 8 })} className="hall-architecture__window-frame" />
            <path d={lancet(win)} fill="url(#hall-glass)" />
            <path d={`M ${win.x} ${win.top + win.w * 0.5} V ${win.top + win.h} M ${win.x - win.w / 2} ${win.top + win.h * 0.58} H ${win.x + win.w / 2}`} className="hall-architecture__mullion" />
          </g>
        ))}

        {/* tonoz kaburgaları: sütunların tepesinden tavana yükselen kavisler */}
        <g className="hall-architecture__ribs">
          <path d="M 150 330 C 220 120, 460 -10, 720 -30" />
          <path d="M 1290 330 C 1220 120, 980 -10, 720 -30" />
          <path d="M 150 330 C 260 200, 360 120, 470 40" />
          <path d="M 1290 330 C 1180 200, 1080 120, 970 40" />
          <path d="M 40 360 C 60 200, 160 60, 300 -20" />
          <path d="M 1400 360 C 1380 200, 1280 60, 1140 -20" />
        </g>

        {/* sütunlar: kenarlarda kalın, içeride ince; başlıklı */}
        {[
          [0, 92],
          [128, 44],
          [1268, 44],
          [1348, 92],
        ].map(([x, w]) => (
          <g key={x}>
            <rect x={x} y="300" width={w} height="320" fill="url(#hall-pillar)" />
            <rect x={x - 6} y="292" width={w + 12} height="18" rx="2" className="hall-architecture__capital" />
            <rect x={x - 4} y="600" width={w + 8} height="22" className="hall-architecture__capital" />
          </g>
        ))}

        {/* duvarın dibi ve taş döşeme (perspektif) */}
        <rect y="596" width="1440" height="14" className="hall-architecture__skirting" />
        <rect y="606" width="1440" height="294" fill="url(#hall-floor)" />
        <path d={`${FLOOR_RAYS} M 0 640 H 1440 M 0 690 H 1440 M 0 760 H 1440 M 0 860 H 1440`} className="hall-architecture__flagstones" />
      </svg>

      {/* pencerelerden süzülen ay ışığı (sabit, yumuşak kenarlı) */}
      <span className="hall-shafts" />

      {/* meşaleler: duvar demiri, titreyen alev, duvara vuran ışık */}
      {['left', 'right'].map((side) => (
        <span key={side} className={`hall-torch hall-torch--${side}`}>
          <span className="hall-torch__glow" />
          <span className="hall-torch__flame" />
          <span className="hall-torch__bracket" />
        </span>
      ))}

      {/* süzülen mumlar (sitenin genel mum bileşeni) ve toz zerreleri */}
      {CANDLES.map((candle) => (
        <span
          key={candle.x}
          className="candle hall-candle"
          style={{ left: `${candle.x}%`, top: `${candle.y}%`, '--scale': candle.scale, animationDuration: '9s', animationDelay: candle.delay }}
        >
          <span className="candle-flame" />
          <span className="candle-body" />
        </span>
      ))}
      {MOTES.map((mote, i) => (
        <i key={i} className="hall-mote" style={{ left: `${mote.x}%`, top: `${mote.y}%`, animationDelay: `${mote.d}s` }} />
      ))}

      {/* Mühür zemin düzleminde döner; çevresindeki yazı ve ışık yerinde kalır. */}
      <div className="hall-seal">
        <span className="hall-seal__glow" />
        <div className="hall-seal__plane">
          <div className="hall-seal__rotor">
            <svg className="hall-seal__rings hall-seal__rings--moving" viewBox="0 0 1000 250">
              <ellipse cx="500" cy="125" rx="494" ry="121" className="hall-seal__ring hall-seal__ring--outer" />
              <ellipse cx="500" cy="125" rx="450" ry="107" className="hall-seal__ring" />
              <ellipse cx="500" cy="125" rx="372" ry="88" className="hall-seal__ring" />
              <ellipse cx="500" cy="125" rx="150" ry="36" className="hall-seal__ring" />
              <path d="M 500 37 V 89 M 500 161 V 213 M 128 125 H 350 M 650 125 H 872" className="hall-seal__ring" />
              <path d="M 500 101 L 513 119 L 566 125 L 513 131 L 500 149 L 487 131 L 434 125 L 487 119 Z" className="hall-seal__star" />
            </svg>
            {houses.map((house) => (
              <img
                key={house.id}
                className="hall-seal__crest"
                data-house={house.id}
                src={houseCrestImage(house.id)}
                alt=""
                width="640"
                height="715"
                decoding="async"
              />
            ))}
          </div>
        </div>
        <svg className="hall-seal__rings" viewBox="0 0 1000 250">
          <defs>
            <path id="hall-seal-text" d="M 28 125 a 472 114 0 1 1 944 0 a 472 114 0 1 1 -944 0" />
          </defs>
          <text className="hall-seal__text">
            <textPath href="#hall-seal-text" startOffset="0">
              {houses.map((house) => `${house.name.toUpperCase()} ✦ `).join('').repeat(2)}
            </textPath>
          </text>
        </svg>
      </div>
    </div>
  )
}

export default HallScene
