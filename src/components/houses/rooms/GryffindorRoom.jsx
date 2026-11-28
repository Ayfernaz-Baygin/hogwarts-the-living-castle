import RoomCrest from './RoomCrest'
import { at, spread } from './stage'

// =========================================================
// Gryffindor ortak salonu — kırmızı kadife, sıcak ışık ve büyük taş şömine (yalnızca süs → aria-hidden)
//
//   arka SVG (sabit):  kırmızı şam desenli duvar, ahşap lambri, taş şömine gövdesi, kadife perdeler
//   hareketli HTML:    şömine ateşi (alev dilleri), yükselen kıvılcımlar, duvarlara vuran titrek ateş ışığı,
//                      şömine üstü mumlar ve aplikler, şöminenin ortasında evin arması (ateşle parlar)
//   ön SVG (sabit):    iki kadife koltuk, pirinç şömine siperi, halı
// Görünüm: index.css → "HOUSES — COMMON ROOMS"
// =========================================================

// Alev dilleri: x (% ateş kutusu), genişlik, yükseklik (%), süre (s), gecikme (s); core → beyaz-sarı iç alev
const FLAMES = [
  { x: 13, w: 18, h: 50, d: 1.5, delay: -0.3 },
  { x: 25, w: 22, h: 76, d: 1.9, delay: -1.1 },
  { x: 38, w: 24, h: 92, d: 1.7, delay: -0.6 },
  { x: 52, w: 26, h: 100, d: 1.6, delay: -1.8 },
  { x: 66, w: 22, h: 80, d: 2.1, delay: -1.4 },
  { x: 80, w: 18, h: 56, d: 1.6, delay: -0.9 },
  { x: 33, w: 14, h: 54, d: 1.2, delay: -0.2, core: true },
  { x: 50, w: 16, h: 64, d: 1.4, delay: -0.8, core: true },
  { x: 66, w: 13, h: 48, d: 1.1, delay: -0.5, core: true },
]
// Kıvılcımlar: başlangıç x (%), yana sapma (px), süre, gecikme
const SPARKS = Array.from({ length: 16 }, (_, i) => ({
  x: spread(i, 37, 70, 15),
  drift: (i % 2 ? 1 : -1) * spread(i, 13, 40, 10),
  d: 2.6 + (i % 5) * 0.45,
  delay: -spread(i, 0.7, 4),
}))
// Şömine rafındaki mumlar ve duvar aplikleri (alevin alt ortası, sahne koordinatı)
const LIGHTS = [
  { x: 486, y: 500, size: 22 },
  { x: 954, y: 500, size: 22 },
  { x: 420, y: 368, size: 30 },
  { x: 1020, y: 368, size: 30 },
]

// Şam deseninin tek motifi (zambak benzeri kıvrım)
const DAMASK = 'M30 6 C38 18 44 26 30 40 C16 26 22 18 30 6 Z M30 40 C40 44 50 40 54 30 C50 46 38 52 30 54 C22 52 10 46 6 30 C10 40 20 44 30 40 Z'
// Şömine gövdesindeki taş sıraları
const STONE_ROWS = Array.from({ length: 11 }, (_, i) => 48 + i * 48)

function GryffindorRoom({ house }) {
  return (
    <div className="room-scene" aria-hidden="true">
      <div className="room-stage">
        {/* ---------- arka plan (sabit) ---------- */}
        <svg className="room-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="gr-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1f0505" />
              <stop offset="0.6" stopColor="#4a0e0c" />
              <stop offset="1" stopColor="#2a0807" />
            </linearGradient>
            <pattern id="gr-damask" width="60" height="64" patternUnits="userSpaceOnUse">
              <path d={DAMASK} fill="#d3a625" opacity="0.11" />
            </pattern>
            <linearGradient id="gr-stone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#2d1f17" />
              <stop offset="0.5" stopColor="#5a4130" />
              <stop offset="1" stopColor="#2d1f17" />
            </linearGradient>
            <linearGradient id="gr-wood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3a1a0c" />
              <stop offset="1" stopColor="#170904" />
            </linearGradient>
            <radialGradient id="gr-firebox" cx="0.5" cy="0.95" r="0.8">
              <stop offset="0" stopColor="#ff9a3c" />
              <stop offset="0.35" stopColor="#8a2a0a" />
              <stop offset="1" stopColor="#0a0302" />
            </radialGradient>
            <radialGradient id="gr-vignette" cx="0.5" cy="0.8" r="0.75">
              <stop offset="0.45" stopColor="#0a0000" stopOpacity="0" />
              <stop offset="1" stopColor="#0a0000" stopOpacity="0.6" />
            </radialGradient>
            <linearGradient id="gr-velvet" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#3c0505" />
              <stop offset="0.25" stopColor="#8a1010" />
              <stop offset="0.5" stopColor="#4a0707" />
              <stop offset="0.75" stopColor="#9a1414" />
              <stop offset="1" stopColor="#3c0505" />
            </linearGradient>
          </defs>

          {/* duvar + şam deseni */}
          <rect width="1440" height="900" fill="url(#gr-wall)" />
          <rect width="1440" height="640" fill="url(#gr-damask)" />
          {/* tavan kirişleri */}
          <rect width="1440" height="34" fill="#140603" />
          {[90, 330, 1110, 1350].map((x) => (
            <path key={x} d={`M${x - 16} 34 H${x + 16} L${x + 10} 58 H${x - 10} Z`} fill="#140603" />
          ))}
          {/* altın kornişli lambri */}
          <rect y="628" width="1440" height="12" fill="#a77d22" opacity="0.65" />
          <rect y="640" width="1440" height="220" fill="url(#gr-wood)" />
          {[40, 250, 1010, 1220].map((x) => (
            <rect key={x} x={x} y="664" width="180" height="160" rx="4" fill="none" stroke="#000" strokeOpacity="0.45" strokeWidth="5" />
          ))}
          {/* ahşap döşeme */}
          <rect y="860" width="1440" height="40" fill="#1c0b05" />

          {/* şömine gövdesi (bacaya kadar) ve taş sıraları */}
          <rect x="520" y="0" width="400" height="570" fill="url(#gr-stone)" />
          <g fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="2">
            {STONE_ROWS.map((y, i) => (
              <g key={y}>
                <path d={`M520 ${y} H920`} />
                {[0, 1, 2, 3].map((k) => (
                  <path key={k} d={`M${560 + k * 100 + (i % 2) * 50} ${y - 48} V${y}`} />
                ))}
              </g>
            ))}
          </g>
          {/* şömine çerçevesi: yan ayaklar + friz + raf */}
          <rect x="488" y="566" width="464" height="294" fill="#3a2a1f" />
          <rect x="500" y="574" width="440" height="84" fill="#4a3628" stroke="#a77d22" strokeOpacity="0.5" strokeWidth="2" />
          <rect x="464" y="538" width="512" height="30" rx="3" fill="#2a170c" />
          <rect x="464" y="538" width="512" height="5" fill="#d3a625" opacity="0.55" />
          {/* ateş kutusu: kemerli açıklık */}
          <path d="M575 860 V730 Q575 668 720 668 Q865 668 865 730 V860 Z" fill="#0a0302" />
          <path d="M590 860 V734 Q590 684 720 684 Q850 684 850 734 V860 Z" fill="url(#gr-firebox)" />
          {/* ocak taşı */}
          <rect x="446" y="856" width="548" height="24" rx="3" fill="#2b2019" />
          {/* kütükler */}
          <g fill="#1d0d06" stroke="#5a2a10" strokeWidth="2">
            <rect x="618" y="818" width="210" height="24" rx="12" transform="rotate(-5 723 830)" />
            <rect x="606" y="824" width="220" height="24" rx="12" transform="rotate(6 716 836)" />
          </g>
          <ellipse cx="720" cy="852" rx="120" ry="7" fill="#ff8a2a" opacity="0.55" />

          {/* duvar aplikleri (pirinç kol + mum) */}
          {[420, 1020].map((x) => (
            <g key={x}>
              <path d={`M${x} 392 C${x} 410 ${x + (x < 720 ? -30 : 30)} 420 ${x + (x < 720 ? -56 : 56)} 404`} fill="none" stroke="#a77d22" strokeWidth="5" />
              <rect x={x - 7} y="370" width="14" height="22" rx="2" fill="#efe2c4" />
            </g>
          ))}
          {/* şömine rafındaki mumlar */}
          {[486, 954].map((x) => (
            <g key={x}>
              <rect x={x - 5} y="502" width="10" height="24" rx="2" fill="#efe2c4" />
              <path d={`M${x - 14} 540 H${x + 14} L${x + 6} 526 H${x - 6} Z`} fill="#a77d22" />
            </g>
          ))}

          {/* kadife perdeler (kenarlarda) ve altın bağlar */}
          <path d="M0 0 H130 C110 220 150 420 120 560 C96 640 70 760 84 900 H0 Z" fill="url(#gr-velvet)" />
          <path d="M1440 0 H1310 C1330 220 1290 420 1320 560 C1344 640 1370 760 1356 900 H1440 Z" fill="url(#gr-velvet)" />
          <g fill="#d3a625">
            <circle cx="112" cy="560" r="10" />
            <path d="M104 568 L98 620 H126 L120 568 Z" opacity="0.85" />
            <circle cx="1328" cy="560" r="10" />
            <path d="M1320 568 L1314 620 H1342 L1336 568 Z" opacity="0.85" />
          </g>
          <rect width="1440" height="14" fill="#d3a625" opacity="0.35" />
          {/* ateşten uzak köşeler karanlıkta (sabit gölge) */}
          <rect width="1440" height="900" fill="url(#gr-vignette)" />
        </svg>

        {/* ---------- ateş ışığı: şömine çevresindeki duvarlara vuran titrek turuncu ışık ---------- */}
        <span className="gr-firelight" style={at(170, 380, 1100, 640)} />

        {/* ---------- şömine ateşi ---------- */}
        <span className="gr-fire" style={at(600, 692, 240, 166)}>
          <span className="gr-fire__bed" />
          {FLAMES.map((flame, i) => (
            <i
              key={i}
              className={`gr-flame ${flame.core ? 'gr-flame--core' : ''}`}
              style={{
                left: `${flame.x}%`,
                width: `${flame.w}%`,
                height: `${flame.h}%`,
                animationDuration: `${flame.d}s`,
                animationDelay: `${flame.delay}s`,
              }}
            />
          ))}
        </span>
        <span className="gr-sparks" style={at(600, 420, 240, 420)}>
          {SPARKS.map((spark, i) => (
            <i
              key={i}
              style={{
                left: `${spark.x}%`,
                '--drift': `${spark.drift}px`,
                animationDuration: `${spark.d}s`,
                animationDelay: `${spark.delay}s`,
              }}
            />
          ))}
        </span>

        {/* mum ve aplik alevleri */}
        {LIGHTS.map((light) => (
          <span
            key={`${light.x}-${light.y}`}
            className="gr-candle"
            style={at(light.x - light.size / 2, light.y - light.size * 1.4, light.size, light.size * 1.4)}
          >
            <i />
          </span>
        ))}

        {/* şömine frizinin ortasında evin arması (ateş ışığıyla parlar) */}
        <RoomCrest house={house} className="gr-crest" style={at(682, 578, 76, 76)} />

        {/* ---------- ön plan (sabit) ---------- */}
        <svg className="room-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="gr-chair" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#250505" />
              <stop offset="1" stopColor="#7a1212" />
            </linearGradient>
            <linearGradient id="gr-chair-r" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0" stopColor="#250505" />
              <stop offset="1" stopColor="#7a1212" />
            </linearGradient>
            <radialGradient id="gr-rug" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#8a1515" />
              <stop offset="0.8" stopColor="#4a0a0a" />
              <stop offset="0.86" stopColor="#c99a2e" />
              <stop offset="0.9" stopColor="#3a0707" />
            </radialGradient>
          </defs>
          <ellipse cx="720" cy="900" rx="560" ry="40" fill="url(#gr-rug)" />
          {/* pirinç şömine siperi */}
          <g stroke="#c99a2e" strokeWidth="4" fill="none" opacity="0.9">
            <path d="M566 862 V826 Q720 806 874 826 V862" />
            {[606, 644, 682, 720, 758, 796, 834].map((x) => (
              <path key={x} d={`M${x} 860 V${812 + Math.abs(720 - x) * 0.09}`} strokeWidth="2" />
            ))}
          </g>
          {/* koltuklar: ateşe bakan iç kenarlar aydınlık */}
          <path d="M150 900 V720 C150 660 190 640 250 640 H330 C390 640 420 670 420 720 V780 C450 780 470 800 470 830 V900 Z" fill="url(#gr-chair)" />
          <path d="M150 760 C120 760 104 780 104 812 V900 H180 V780 Z" fill="#3a0808" />
          <path d="M408 700 C420 720 424 760 424 790" stroke="#ff9a4a" strokeOpacity="0.45" strokeWidth="5" fill="none" />
          <path d="M1290 900 V720 C1290 660 1250 640 1190 640 H1110 C1050 640 1020 670 1020 720 V780 C990 780 970 800 970 830 V900 Z" fill="url(#gr-chair-r)" />
          <path d="M1290 760 C1320 760 1336 780 1336 812 V900 H1260 V780 Z" fill="#3a0808" />
          <path d="M1032 700 C1020 720 1016 760 1016 790" stroke="#ff9a4a" strokeOpacity="0.45" strokeWidth="5" fill="none" />
          {/* koltuk düğmeleri (altın) */}
          <g fill="#d3a625" opacity="0.6">
            {[220, 270, 320, 370].map((x) => (
              <circle key={x} cx={x} cy="690" r="3" />
            ))}
            {[1070, 1120, 1170, 1220].map((x) => (
              <circle key={x} cx={x} cy="690" r="3" />
            ))}
          </g>
        </svg>
      </div>
    </div>
  )
}

export default GryffindorRoom
