import RoomCrest from './RoomCrest'
import { at, spread } from './stage'

// =========================================================
// Slytherin ortak salonu — göl altındaki zindan: yeşil ışık, taş sütunlar, göl pencereleri (yalnızca süs)
//
//   arka SVG (sabit):  yeşil-siyah taş duvar, alçak tonozlar, sütunlar
//   pencereler (HTML): gölün içi — yüzeyden süzülen ışık, ağır ağır kayan su yansımaları (kostik),
//                      yükselen kabarcıklar, salınan su yosunları, uzaktan geçen balık sürüsü
//   ön SVG (sabit):    taş pencere çerçeveleri ve demir kafes, pencerenin üstünde gümüş yılan oyması, deri koltuklar
//   oda ışığı (HTML):  pencerelerden yere vuran yeşil dalga ışığı, zincirle sarkan yeşil fenerler, gümüş parıltılar
// Görünüm: index.css → "HOUSES — COMMON ROOMS"
// =========================================================

// Göl pencereleri (sahne koordinatı): orta büyük pencere + iki yan pencere
const WINDOWS = [
  { id: 'left', x: 404, y: 600, w: 128, h: 260 },
  { id: 'centre', x: 560, y: 520, w: 320, h: 340 },
  { id: 'right', x: 908, y: 600, w: 128, h: 260 },
]
// yarım daire kemerli pencere yolu (SVG)
const arch = ({ x, y, w, h }) => `M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} Z`
// kemerin iki yanındaki köşeler (pencere kutusu dikdörtgen kırpılır, köşeleri ön plandaki duvar örter → akıcı)
const spandrels = ({ x, y, w }) => `M${x} ${y} H${x + w} V${y + w / 2} A${w / 2} ${w / 2} 0 0 0 ${x} ${y + w / 2} Z`

// Kabarcıklar: pencere içindeki x (%), boyut (px), süre, gecikme
const BUBBLES = Array.from({ length: 14 }, (_, i) => ({
  x: spread(i, 29, 84, 8),
  size: 4 + (i % 4) * 2.5,
  d: 7 + (i % 5) * 1.6,
  delay: -spread(i, 1.9, 11),
}))
// Su yosunları: pencere içindeki x (%), yükseklik (%), gecikme
const KELP = [
  { x: 4, h: 62, delay: 0 },
  { x: 20, h: 44, delay: -2.2 },
  { x: 72, h: 54, delay: -1.1 },
  { x: 86, h: 70, delay: -3.4 },
]
// Gümüş parıltılar (sahne koordinatı)
const GLINTS = [
  { x: 720, y: 494, delay: 0 },
  { x: 610, y: 530, delay: -1.6 },
  { x: 830, y: 530, delay: -3.1 },
  { x: 425, y: 142, delay: -2.4 },
  { x: 1015, y: 142, delay: -0.8 },
  { x: 468, y: 590, delay: -4.2 },
  { x: 972, y: 590, delay: -2.9 },
]
// Fenerler: x, zincir uzunluğu (sahne birimi), gecikme
const LAMPS = [
  { x: 300, chain: 120, delay: 0 },
  { x: 1140, chain: 120, delay: -2.6 },
  { x: 470, chain: 60, delay: -1.3 },
  { x: 970, chain: 60, delay: -3.8 },
]

// Yosun yaprağı (pencere içinde, alttan büyür)
const FROND = 'M30 200 C18 160 40 140 26 110 C14 82 36 62 24 34 C20 22 26 8 30 0 C36 14 40 30 36 46 C30 70 46 88 36 116 C28 140 46 162 34 200 Z'
// Balık sürüsü: küçük siluetler
const FISH = [
  [10, 30, 1],
  [34, 18, 0.8],
  [52, 40, 0.9],
  [70, 24, 0.7],
  [24, 52, 0.75],
  [84, 46, 0.85],
]

function SlytherinRoom({ house }) {
  return (
    <div className="room-scene" aria-hidden="true">
      <div className="room-stage">
        {/* ---------- arka plan (sabit) ---------- */}
        <svg className="room-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="sl-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#030a07" />
              <stop offset="0.55" stopColor="#0b2219" />
              <stop offset="1" stopColor="#06140e" />
            </linearGradient>
            <pattern id="sl-ashlar" width="120" height="60" patternUnits="userSpaceOnUse">
              <path d="M0 0 H120 M0 30 H120 M60 0 V30 M0 30 V60 M120 30 V60" fill="none" stroke="#000" strokeOpacity="0.45" strokeWidth="2" />
            </pattern>
            <linearGradient id="sl-column" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#030806" />
              <stop offset="0.45" stopColor="#1c3a2d" />
              <stop offset="1" stopColor="#040a07" />
            </linearGradient>
            <radialGradient id="sl-window-glow" cx="0.5" cy="0.62" r="0.5">
              <stop offset="0" stopColor="#2bd38c" stopOpacity="0.32" />
              <stop offset="1" stopColor="#2bd38c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sl-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0d2a1e" />
              <stop offset="1" stopColor="#020604" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#sl-wall)" />
          <rect width="1440" height="860" fill="url(#sl-ashlar)" />
          {/* pencerelerin duvara yaydığı yeşil ışık */}
          <ellipse cx="720" cy="640" rx="620" ry="360" fill="url(#sl-window-glow)" />
          {/* alçak tonozlar: sütunlardan yükselen kemerler */}
          <g fill="none" stroke="#1c3a2d" strokeWidth="18" strokeLinecap="round">
            <path d="M-40 180 Q190 -20 425 180" />
            <path d="M425 180 Q720 -60 1015 180" />
            <path d="M1015 180 Q1250 -20 1480 180" />
          </g>
          <g fill="none" stroke="#000" strokeOpacity="0.5" strokeWidth="4">
            <path d="M-40 196 Q190 -4 425 196" />
            <path d="M425 196 Q720 -44 1015 196" />
            <path d="M1015 196 Q1250 -4 1480 196" />
          </g>
          {/* sütunlar (başlık + gövde + kaide) */}
          {[425, 1015].map((x) => (
            <g key={x}>
              <rect x={x - 26} y="150" width="52" height="710" fill="url(#sl-column)" />
              <rect x={x - 38} y="140" width="76" height="26" rx="3" fill="#163024" />
              <rect x={x - 38} y="834" width="76" height="26" rx="3" fill="#0e2219" />
            </g>
          ))}
          {/* cilalı taş zemin */}
          <rect y="860" width="1440" height="40" fill="url(#sl-floor)" />
        </svg>

        {/* ---------- göl pencereleri: gölün içi ---------- */}
        {WINDOWS.map((win) => (
          <span key={win.id} className="sl-window" style={at(win.x, win.y, win.w, win.h)}>
            <span className="sl-window__rays" />
            <span className="sl-window__caustics" />
            {win.id === 'centre' && (
              <svg className="sl-fish" viewBox="0 0 100 60">
                {FISH.map(([x, y, s]) => (
                  <path key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`} d="M0 0 C4 -4 12 -4 16 0 C12 4 4 4 0 0 Z M16 0 L22 -4 L21 0 L22 4 Z" />
                ))}
              </svg>
            )}
            {KELP.filter((_, k) => win.id === 'centre' || k % 2 === (win.id === 'left' ? 0 : 1)).map((kelp) => (
              <svg
                key={kelp.x}
                className="sl-kelp"
                viewBox="0 0 60 200"
                preserveAspectRatio="none"
                style={{
                  left: `${kelp.x}%`,
                  height: `${kelp.h}%`,
                  animationDelay: `${kelp.delay}s`,
                }}
              >
                <path d={FROND} />
              </svg>
            ))}
            <span className="sl-bubbles">
              {BUBBLES.filter((_, b) => win.id === 'centre' || b % 3 === 0).map((bubble, b) => (
                <i
                  key={b}
                  style={{
                    left: `${bubble.x}%`,
                    width: bubble.size,
                    height: bubble.size,
                    animationDuration: `${bubble.d}s, ${2 + (b % 3)}s`,
                    animationDelay: `${bubble.delay}s`,
                  }}
                />
              ))}
            </span>
          </span>
        ))}

        {/* ---------- ön plan (sabit): taş çerçeveler, demir kafes, gümüş yılan oyması, koltuklar ---------- */}
        <svg className="room-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="sl-leather" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#123526" />
              <stop offset="1" stopColor="#020705" />
            </linearGradient>
            <clipPath id="sl-spandrels">
              {WINDOWS.map((win) => (
                <path key={win.id} d={spandrels(win)} />
              ))}
            </clipPath>
          </defs>
          {/* kemer köşeleri: arka plandaki duvarın aynısı */}
          <g clipPath="url(#sl-spandrels)">
            <rect width="1440" height="900" fill="url(#sl-wall)" />
            <rect width="1440" height="860" fill="url(#sl-ashlar)" />
            <ellipse cx="720" cy="640" rx="620" ry="360" fill="url(#sl-window-glow)" />
          </g>
          {WINDOWS.map((win) => (
            <g key={win.id}>
              <path
                d={arch({
                  x: win.x - 14,
                  y: win.y - 14,
                  w: win.w + 28,
                  h: win.h + 14,
                })}
                fill="none"
                stroke="#10241b"
                strokeWidth="22"
              />
              <path d={arch(win)} fill="none" stroke="#2c4a3c" strokeWidth="4" />
            </g>
          ))}
          {/* demir kafes: orta pencerede dikey kayıtlar + yatay kuşaklar */}
          <g stroke="#050d09" strokeWidth="7" fill="none">
            <path d="M667 860 V540 M773 860 V540 M560 700 H880 M560 780 H880" />
            <path d="M468 860 V600 M404 740 H532 M972 860 V600 M908 740 H1036" />
          </g>
          {/* orta pencerenin kemerinde kıvrılan gümüş yılan */}
          <path
            d="M548 690 C540 610 560 550 610 520 C650 496 690 506 720 496 C752 486 790 496 830 520 C880 550 900 610 892 690"
            fill="none"
            stroke="#c3cad0"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.8"
          />
          {/* yılanın pulları: gövde boyunca kesik koyu çizgi */}
          <path
            d="M548 690 C540 610 560 550 610 520 C650 496 690 506 720 496 C752 486 790 496 830 520 C880 550 900 610 892 690"
            fill="none"
            stroke="#3a4248"
            strokeWidth="2.5"
            strokeDasharray="6 5"
          />
          <path d="M892 690 l-10 14 l18 -4 Z" fill="#c3cad0" opacity="0.75" />
          {/* deri koltuklar (yanlarda, gölge içinde) */}
          <path d="M90 900 V780 C90 750 110 736 140 736 H330 C360 736 380 750 380 780 V900 Z" fill="url(#sl-leather)" />
          <path
            d="M70 900 V800 C70 784 82 776 98 776 C114 776 120 788 120 800 V900 Z M350 900 V800 C350 788 356 776 372 776 C388 776 400 784 400 800 V900 Z"
            fill="#06150e"
          />
          <path d="M1060 900 V780 C1060 750 1080 736 1110 736 H1300 C1330 736 1350 750 1350 780 V900 Z" fill="url(#sl-leather)" />
          <path
            d="M1040 900 V800 C1040 784 1052 776 1068 776 C1084 776 1090 788 1090 800 V900 Z M1320 900 V800 C1320 788 1326 776 1342 776 C1358 776 1370 784 1370 800 V900 Z"
            fill="#06150e"
          />
          <g stroke="#2bd38c" strokeOpacity="0.25" strokeWidth="2" fill="none">
            <path d="M140 738 H330" />
            <path d="M1110 738 H1300" />
          </g>
        </svg>

        {/* ---------- oda ışığı ---------- */}
        {/* pencerelerden yere ve duvara vuran, ağır ağır kayan dalga ışığı */}
        <span className="sl-floorlight" style={at(330, 640, 780, 260)}>
          <span className="sl-floorlight__net" />
        </span>
        <span className="sl-ambient" style={at(240, 400, 960, 520)} />

        {/* zincirle sarkan yeşil fenerler */}
        {LAMPS.map((lamp) => (
          <span
            key={lamp.x}
            className="sl-lamp"
            style={{
              ...at(lamp.x - 20, 0, 40, lamp.chain + 70),
              animationDelay: `${lamp.delay}s`,
            }}
          >
            <i />
          </span>
        ))}

        {/* orta pencerenin kemerinde, camın önünde evin arması */}
        <RoomCrest house={house} className="sl-crest" style={at(684, 546, 72, 72)} />

        {/* gümüş parıltılar */}
        {GLINTS.map((glint) => (
          <span
            key={`${glint.x}-${glint.y}`}
            className="sl-glint"
            style={{
              ...at(glint.x - 9, glint.y - 9, 18, 18),
              animationDelay: `${glint.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
}

export default SlytherinRoom
