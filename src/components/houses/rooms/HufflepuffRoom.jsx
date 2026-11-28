import RoomCrest from './RoomCrest'
import { at, spread } from './stage'

// =========================================================
// Hufflepuff ortak salonu — toprağın altında, bal rengi ahşap, yuvarlak pencereler ve bitkiler (yalnızca süs)
//
//   arka SVG (sabit):  bal rengi ahşap duvar, alçak kemerli kirişler, raflar
//   pencereler (HTML): güneşli çayır — kayan bulutlar, rüzgârda sallanan çiçekler ve otlar, uçuşan kelebek
//   ön SVG (sabit):    yuvarlak pencere çerçeveleri (ortadaki tekerlek gibi parmaklıklı), sarı-siyah koltuklar
//   hareketli HTML:    pencereden süzülen güneş huzmeleri, tavandan sarkan ve rafta sallanan bitkiler,
//                      havada süzülen altın polen, yerde kıpırdayan ışık benekleri;
//                      ortadaki pencerenin göbeğinde evin arması
// Görünüm: index.css → "HOUSES — COMMON ROOMS"
// =========================================================

// Yuvarlak pencereler: merkez + yarıçap (sahne koordinatı)
const WINDOWS = [
  { id: 'left', cx: 455, cy: 690, r: 62 },
  { id: 'centre', cx: 720, cy: 700, r: 150 },
  { id: 'right', cx: 985, cy: 690, r: 62 },
]
// Tavandan (kirişten) sarkan bitkiler: x, asıldığı yükseklik, ip uzunluğu, gecikme
// (içteki ikisi kemerli kirişin alçak yerinden sarkar → menünün altında kalır)
const HANGING = [
  { x: 60, top: 0, rope: 150, delay: 0 },
  { x: 395, top: 64, rope: 34, delay: -2.1 },
  { x: 1045, top: 64, rope: 34, delay: -1.2 },
  { x: 1380, top: 0, rope: 150, delay: -3.3 },
]
// Raftaki saksı bitkileri: x, y (saksının altı), boyut, gecikme
const POTTED = [
  { x: 200, y: 640, size: 64, delay: 0 },
  { x: 290, y: 640, size: 52, delay: -1.4 },
  { x: 365, y: 640, size: 58, delay: -2.6 },
  { x: 1075, y: 640, size: 58, delay: -0.7 },
  { x: 1150, y: 640, size: 52, delay: -2 },
  { x: 1240, y: 640, size: 64, delay: -3.1 },
]
// Havada süzülen altın polen
const POLLEN = Array.from({ length: 20 }, (_, i) => ({
  x: spread(i, 71, 1300, 70),
  y: spread(i, 43, 560, 300),
  d: 10 + (i % 5) * 2.5,
  delay: -spread(i, 2.3, 14),
}))
// Yerde ve duvarda kıpırdayan ışık benekleri
const DAPPLES = [
  { x: 560, y: 840, w: 120, delay: 0 },
  { x: 700, y: 856, w: 90, delay: -2 },
  { x: 820, y: 836, w: 110, delay: -3.5 },
  { x: 470, y: 862, w: 70, delay: -1.2 },
]

const LEAF = 'M0 0 C6 -10 18 -12 26 -6 C18 0 8 4 0 0 Z'
// Sarkan bitkinin yaprakları (aşağı uzanan sarmaşık)
const VINE_LEAVES = Array.from({ length: 9 }, (_, i) => ({
  y: 10 + i * 15,
  side: i % 2 ? 1 : -1,
  rot: (i % 2 ? 30 : 150) + (i % 3) * 8,
}))

// Saksı bitkisi (kendi küçük SVG'si) — yapraklar bir bütün olarak sallanır
function PottedPlant() {
  return (
    <svg viewBox="0 0 60 80" className="hf-plant__svg">
      <g className="hf-plant__leaves" fill="#4f8a2f">
        <path d="M30 52 C18 40 8 30 10 14 C20 22 28 34 30 52 Z" />
        <path d="M30 52 C42 40 52 30 50 14 C40 22 32 34 30 52 Z" />
        <path d="M30 54 C26 36 28 18 34 4 C40 20 36 38 30 54 Z" fill="#6aa83c" />
        <path d="M30 54 C20 46 6 46 0 38 C12 34 24 40 30 54 Z" fill="#3f7426" />
        <path d="M30 54 C40 46 54 46 60 38 C48 34 36 40 30 54 Z" fill="#3f7426" />
      </g>
      {/* bakır saksı */}
      <path d="M14 52 H46 L42 80 H18 Z" fill="#b8692e" />
      <rect x="12" y="50" width="36" height="7" rx="2" fill="#d98a45" />
    </svg>
  )
}

function HufflepuffRoom({ house }) {
  const centre = WINDOWS[1]
  return (
    <div className="room-scene" aria-hidden="true">
      <div className="room-stage">
        {/* ---------- arka plan (sabit) ---------- */}
        <svg className="room-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="hf-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5a3610" />
              <stop offset="0.45" stopColor="#9a6624" />
              <stop offset="1" stopColor="#6e4414" />
            </linearGradient>
            <pattern id="hf-planks" width="1440" height="44" patternUnits="userSpaceOnUse">
              <path d="M0 43 H1440" stroke="#3a2208" strokeOpacity="0.45" strokeWidth="2" />
              <path d="M0 8 C300 12 600 4 900 9 S1300 6 1440 9" stroke="#e8b25a" strokeOpacity="0.08" strokeWidth="2" fill="none" />
            </pattern>
            <radialGradient id="hf-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffe08a" stopOpacity="0.5" />
              <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hf-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7a4c18" />
              <stop offset="1" stopColor="#3a2208" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#hf-wall)" />
          <rect width="1440" height="860" fill="url(#hf-planks)" />
          {/* alçak, kemerli tavan kirişleri (toprak altı: yuvarlak hatlar) */}
          <path d="M0 0 H1440 V120 Q720 -20 0 120 Z" fill="#3e250b" />
          <path d="M0 120 Q720 -20 1440 120" fill="none" stroke="#2a1806" strokeWidth="22" />
          <path d="M0 132 Q720 -8 1440 132" fill="none" stroke="#c48a3a" strokeOpacity="0.35" strokeWidth="3" />
          {[180, 460, 980, 1260].map((x) => (
            <path key={x} d={`M${x} ${x < 720 ? 70 - x * 0.04 : 70 - (1440 - x) * 0.04} V0`} stroke="#2a1806" strokeWidth="18" />
          ))}
          {/* pencerelerin duvara vuran sıcak ışığı */}
          <circle cx={centre.cx} cy={centre.cy} r="420" fill="url(#hf-glow)" />
          {/* raflar */}
          {[
            [160, 640, 250],
            [1030, 640, 250],
          ].map(([x, y, w]) => (
            <g key={x}>
              <rect x={x} y={y} width={w} height="12" rx="2" fill="#4a2c0c" />
              <path d={`M${x + 20} ${y + 12} l14 22 M${x + w - 20} ${y + 12} l-14 22`} stroke="#4a2c0c" strokeWidth="7" />
            </g>
          ))}
          {/* ahşap döşeme */}
          <rect y="860" width="1440" height="40" fill="url(#hf-floor)" />
        </svg>

        {/* ---------- yuvarlak pencereler: güneşli çayır ---------- */}
        {WINDOWS.map((win) => (
          <span key={win.id} className="hf-window" style={at(win.cx - win.r, win.cy - win.r, win.r * 2, win.r * 2)}>
            <i className="hf-cloud" />
            <i className="hf-cloud hf-cloud--small" />
            <svg className="hf-meadow" viewBox="0 0 300 300" preserveAspectRatio="none">
              <path d="M0 210 Q80 170 160 200 T300 190 V300 H0 Z" fill="#7fb24a" />
              <path d="M0 240 Q100 210 200 236 T300 230 V300 H0 Z" fill="#5c9636" />
            </svg>
            <svg className="hf-flowers" viewBox="0 0 300 120" preserveAspectRatio="none">
              {Array.from({ length: 11 }, (_, f) => {
                const x = 14 + f * 27
                const top = 40 + ((f * 23) % 40)
                return (
                  <g key={f}>
                    <path d={`M${x} 120 Q${x - 4} ${top + 30} ${x} ${top}`} stroke="#3f7426" strokeWidth="3" fill="none" />
                    <circle cx={x} cy={top} r="7" fill={f % 3 ? '#f2cb55' : '#fff4d6'} />
                    <circle cx={x} cy={top} r="2.6" fill="#b8691c" />
                  </g>
                )
              })}
            </svg>
            {win.id === 'centre' && <i className="hf-butterfly" />}
          </span>
        ))}

        {/* ---------- ön plan (sabit): pencere çerçeveleri, tekerlek parmaklık, koltuklar ---------- */}
        <svg className="room-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="hf-sofa" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f0c84e" />
              <stop offset="1" stopColor="#9a6a12" />
            </linearGradient>
            {/* yuvarlak pencerenin dışındaki köşeler: pencere kutusu dikdörtgen kırpılır, köşeleri bu duvar parçası örter (akıcı) */}
            <clipPath id="hf-corners">
              {WINDOWS.map((win) => (
                <path
                  key={win.id}
                  clipRule="evenodd"
                  d={`M${win.cx - win.r} ${win.cy - win.r} h${win.r * 2} v${win.r * 2} h-${win.r * 2} Z M${win.cx - win.r} ${win.cy} a${win.r} ${win.r} 0 1 0 ${win.r * 2} 0 a${win.r} ${win.r} 0 1 0 -${win.r * 2} 0 Z`}
                />
              ))}
            </clipPath>
          </defs>
          <g clipPath="url(#hf-corners)">
            <rect width="1440" height="900" fill="url(#hf-wall)" />
            <rect width="1440" height="860" fill="url(#hf-planks)" />
            <circle cx={centre.cx} cy={centre.cy} r="420" fill="url(#hf-glow)" />
          </g>
          {WINDOWS.map((win) => (
            <g key={win.id} fill="none">
              <circle cx={win.cx} cy={win.cy} r={win.r + 12} stroke="#3e250b" strokeWidth="24" />
              <circle cx={win.cx} cy={win.cy} r={win.r} stroke="#d9a441" strokeWidth="3" />
            </g>
          ))}
          {/* ortadaki pencerenin tekerlek gibi parmaklıkları */}
          <g stroke="#3e250b" strokeWidth="8" strokeLinecap="round">
            {[0, 45, 90, 135].map((angle) => {
              const rad = (angle * Math.PI) / 180
              const dx = Math.cos(rad) * centre.r
              const dy = Math.sin(rad) * centre.r
              return <path key={angle} d={`M${centre.cx - dx} ${centre.cy - dy} L${centre.cx + dx} ${centre.cy + dy}`} />
            })}
          </g>
          <circle cx={centre.cx} cy={centre.cy} r="46" fill="#3e250b" stroke="#d9a441" strokeWidth="3" />
          {/* sarı-siyah, yuvarlak hatlı koltuklar */}
          <path d="M120 900 V800 C120 760 150 740 190 740 H350 C390 740 420 760 420 800 V900 Z" fill="url(#hf-sofa)" />
          <path
            d="M96 900 V818 C96 794 112 782 132 782 C152 782 162 796 162 818 V900 Z M378 900 V818 C378 796 388 782 408 782 C428 782 444 794 444 818 V900 Z"
            fill="#2b231a"
          />
          <path d="M1020 900 V800 C1020 760 1050 740 1090 740 H1250 C1290 740 1320 760 1320 800 V900 Z" fill="url(#hf-sofa)" />
          <path
            d="M996 900 V818 C996 794 1012 782 1032 782 C1052 782 1062 796 1062 818 V900 Z M1278 900 V818 C1278 796 1288 782 1308 782 C1328 782 1344 794 1344 818 V900 Z"
            fill="#2b231a"
          />
          {/* siyah biye ve kapitone düğmeler */}
          <g stroke="#2b231a" strokeWidth="4" fill="none" opacity="0.85">
            <path d="M170 760 H370" />
            <path d="M1070 760 H1270" />
          </g>
          <g fill="#7a4c10">
            {[200, 250, 300, 350, 1100, 1150, 1200, 1250].map((x) => (
              <circle key={x} cx={x} cy="800" r="3.5" />
            ))}
          </g>
        </svg>

        {/* ---------- ışık ve bitkiler ---------- */}
        <span className="hf-sunbeams" style={at(320, 560, 800, 340)} />
        {DAPPLES.map((spot) => (
          <span
            key={spot.x}
            className="hf-dapple"
            style={{
              ...at(spot.x - spot.w / 2, spot.y - spot.w * 0.15, spot.w, spot.w * 0.3),
              animationDelay: `${spot.delay}s`,
            }}
          />
        ))}

        {HANGING.map((plant) => (
          <span
            key={plant.x}
            className="hf-hanging"
            style={{
              ...at(plant.x - 40, plant.top, 80, plant.rope + 150),
              '--rope': `${((plant.rope - 12) / (plant.rope + 150)) * 100}%`,
              animationDelay: `${plant.delay}s`,
            }}
          >
            <svg viewBox="0 0 80 170" preserveAspectRatio="xMidYMax meet">
              {/* bakır saksı */}
              <path d="M20 10 H60 L54 34 H26 Z" fill="#b8692e" />
              <rect x="17" y="6" width="46" height="7" rx="2" fill="#d98a45" />
              {/* aşağı sarkan sarmaşıklar */}
              {[-1, 1].map((side) => (
                <g key={side} transform={`translate(${40 + side * 12} 30)`}>
                  <path d={`M0 0 Q${side * 8} 70 ${side * 2} 135`} stroke="#3f7426" strokeWidth="2" fill="none" />
                  {VINE_LEAVES.map((leaf, i) => (
                    <path
                      key={i}
                      d={LEAF}
                      fill={i % 2 ? '#5c9636' : '#4f8a2f'}
                      transform={`translate(${side * (i % 3)} ${leaf.y}) rotate(${side * leaf.rot})`}
                    />
                  ))}
                </g>
              ))}
            </svg>
          </span>
        ))}

        {POTTED.map((plant) => (
          <span
            key={plant.x}
            className="hf-plant"
            style={{
              ...at(plant.x - plant.size / 2, plant.y - plant.size * 1.33, plant.size, plant.size * 1.33),
              animationDelay: `${plant.delay}s`,
            }}
          >
            <PottedPlant />
          </span>
        ))}

        {POLLEN.map((grain, i) => (
          <span
            key={i}
            className="hf-pollen"
            style={{
              ...at(grain.x, grain.y, 6, 6),
              animationDuration: `${grain.d}s`,
              animationDelay: `${grain.delay}s`,
            }}
          />
        ))}

        {/* ortadaki pencerenin göbeğinde evin arması */}
        <RoomCrest house={house} className="hf-crest" style={at(centre.cx - 38, centre.cy - 38, 76, 76)} />
      </div>
    </div>
  )
}

export default HufflepuffRoom
