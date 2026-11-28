import RoomCrest from './RoomCrest'
import { at, spread } from './stage'

// =========================================================
// Ravenclaw ortak salonu — kulenin tepesinde, yıldız boyalı kubbe ve yüksek kemerli pencereler (yalnızca süs)
//
//   arka SVG (sabit):  yıldızlı kubbe ve bronz kaburgaları, mavi taş duvar, gece gökyüzüne açılan pencereler
//                      (uzakta dağ silueti), pencere aralarında kitap rafları, yıldızlı halı
//   hareketli HTML:    kubbede ağır ağır dönen takımyıldız çarkı, göz kırpan yıldızlar,
//                      pencerede kayan yıldız, esintide dalgalanan ipek perdeler,
//                      pencereden süzülen ay ışığı ve içinde süzülen bronz toz
// Görünüm: index.css → "HOUSES — COMMON ROOMS"
// =========================================================

// Pencereler (sahne koordinatı): orta, iki yan, iki dış
const WINDOWS = [
  { id: 'outer-left', x: 200, y: 560, w: 100, h: 300 },
  { id: 'left', x: 410, y: 540, w: 130, h: 320 },
  { id: 'centre', x: 610, y: 500, w: 220, h: 360 },
  { id: 'right', x: 900, y: 540, w: 130, h: 320 },
  { id: 'outer-right', x: 1140, y: 560, w: 100, h: 300 },
]
const arch = ({ x, y, w, h }) => `M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} Z`
// orta pencerenin kemer köşeleri (kayan yıldız kutusu dikdörtgen kırpılır, köşeleri bu duvar parçası örter)
const spandrels = ({ x, y, w }) => `M${x} ${y} H${x + w} V${y + w / 2} A${w / 2} ${w / 2} 0 0 0 ${x} ${y + w / 2} Z`
const CENTRE = WINDOWS[2]

// Kitap rafları: x, genişlik
const SHELVES = [
  { x: 312, w: 86 },
  { x: 549, w: 52 },
  { x: 839, w: 52 },
  { x: 1042, w: 86 },
]
const BOOK_COLOURS = ['#1b2c66', '#946b2d', '#2a4f9e', '#5c4320', '#16224f', '#b08443', '#22397a']

// Kubbeye boyanmış sabit altın yıldızlar
const PAINTED = Array.from({ length: 70 }, (_, i) => ({
  x: spread(i, 211, 1440),
  y: spread(i, 97, 330, 20),
  r: 1 + (i % 3) * 0.6,
}))
// Göz kırpan yıldızlar (HTML): x, y, boyut, gecikme
const TWINKLES = Array.from({ length: 28 }, (_, i) => ({
  x: spread(i, 157, 1380, 30),
  y: spread(i, 71, 300, 30),
  size: 10 + (i % 4) * 4,
  delay: -spread(i, 0.9, 6),
}))

// Dönen takımyıldız çarkı (1000 × 1000): yıldız noktaları + çizgiler (gerçek takımyıldız adı verilmez — süs)
const WHEEL_STARS = Array.from({ length: 90 }, (_, i) => {
  const angle = (i * 137.5 * Math.PI) / 180
  const radius = 90 + ((i * 53) % 400)
  return {
    x: Math.round(500 + Math.cos(angle) * radius),
    y: Math.round(500 + Math.sin(angle) * radius),
    r: 1.2 + (i % 4) * 0.7,
  }
})
const CONSTELLATIONS = [
  [
    [150, 420],
    [210, 380],
    [270, 400],
    [320, 350],
    [380, 370],
  ],
  [
    [620, 120],
    [660, 180],
    [720, 170],
    [760, 230],
    [700, 260],
  ],
  [
    [780, 620],
    [840, 580],
    [880, 640],
    [840, 700],
    [790, 690],
  ],
  [
    [260, 720],
    [320, 760],
    [300, 830],
    [380, 860],
  ],
  [
    [440, 300],
    [500, 240],
    [560, 280],
    [520, 340],
    [440, 300],
  ],
]

// Ay ışığındaki bronz toz
const MOTES = Array.from({ length: 14 }, (_, i) => ({
  x: spread(i, 23, 80, 10),
  y: spread(i, 37, 80, 10),
  d: 9 + (i % 4) * 2,
  delay: -spread(i, 1.7, 12),
}))

function RavenclawRoom({ house }) {
  return (
    <div className="room-scene" aria-hidden="true">
      <div className="room-stage">
        {/* ---------- arka plan (sabit) ---------- */}
        <svg className="room-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <radialGradient id="rv-dome" cx="0.5" cy="1" r="1">
              <stop offset="0" stopColor="#1d3270" />
              <stop offset="0.6" stopColor="#0d1a45" />
              <stop offset="1" stopColor="#050a1f" />
            </radialGradient>
            <linearGradient id="rv-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#101a3a" />
              <stop offset="1" stopColor="#070c1f" />
            </linearGradient>
            <linearGradient id="rv-night" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0a1338" />
              <stop offset="0.7" stopColor="#24408a" />
              <stop offset="1" stopColor="#3f63b0" />
            </linearGradient>
            <linearGradient id="rv-bronze" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d0a166" />
              <stop offset="1" stopColor="#6b4a1c" />
            </linearGradient>
            <linearGradient id="rv-carpet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1b2c66" />
              <stop offset="1" stopColor="#070c24" />
            </linearGradient>
            {WINDOWS.map((win) => (
              <clipPath key={win.id} id={`rv-clip-${win.id}`}>
                <path d={arch(win)} />
              </clipPath>
            ))}
          </defs>

          {/* kubbe: gece mavisi, altın yıldızlar, bronz kaburgalar */}
          <rect width="1440" height="372" fill="url(#rv-dome)" />
          <g fill="#e6c27a" opacity="0.55">
            {PAINTED.map((star, i) => (
              <circle key={i} cx={star.x} cy={star.y} r={star.r} />
            ))}
          </g>
          <g stroke="#946b2d" strokeOpacity="0.55" strokeWidth="6" fill="none">
            {[-520, -300, -120, 0, 120, 300, 520].map((dx) => (
              <path key={dx} d={`M720 -260 Q${720 + dx * 0.9} 60 ${720 + dx * 1.45} 360`} />
            ))}
          </g>
          {/* kubbe kornişi */}
          <rect y="352" width="1440" height="22" fill="url(#rv-bronze)" />
          <rect y="374" width="1440" height="6" fill="#000" opacity="0.4" />

          {/* duvar */}
          <rect y="380" width="1440" height="480" fill="url(#rv-wall)" />
          <g fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="2">
            {[440, 500, 560, 620, 680, 740, 800].map((y) => (
              <path key={y} d={`M0 ${y} H1440`} />
            ))}
          </g>

          {/* pencereler: gece gökyüzü + uzak dağlar */}
          {WINDOWS.map((win) => (
            <g key={win.id} clipPath={`url(#rv-clip-${win.id})`}>
              <rect x={win.x} y={win.y} width={win.w} height={win.h} fill="url(#rv-night)" />
              <path
                d={`M${win.x} ${win.y + win.h * 0.78} L${win.x + win.w * 0.2} ${win.y + win.h * 0.66} L${win.x + win.w * 0.38} ${win.y + win.h * 0.74} L${win.x + win.w * 0.6} ${win.y + win.h * 0.6} L${win.x + win.w * 0.82} ${win.y + win.h * 0.72} L${win.x + win.w} ${win.y + win.h * 0.66} V${win.y + win.h} H${win.x} Z`}
                fill="#0a1230"
              />
              <path
                d={`M${win.x} ${win.y + win.h * 0.88} L${win.x + win.w * 0.3} ${win.y + win.h * 0.8} L${win.x + win.w * 0.55} ${win.y + win.h * 0.86} L${win.x + win.w * 0.8} ${win.y + win.h * 0.78} L${win.x + win.w} ${win.y + win.h * 0.84} V${win.y + win.h} H${win.x} Z`}
                fill="#050a1c"
              />
            </g>
          ))}
          {/* pencere çerçeveleri ve kayıtları */}
          {WINDOWS.map((win) => (
            <g key={`f-${win.id}`} fill="none">
              <path
                d={arch({
                  x: win.x - 10,
                  y: win.y - 10,
                  w: win.w + 20,
                  h: win.h + 10,
                })}
                stroke="#1b2850"
                strokeWidth="16"
              />
              <path d={arch(win)} stroke="url(#rv-bronze)" strokeWidth="3" />
              <path d={`M${win.x + win.w / 2} ${win.y + win.h} V${win.y + 10}`} stroke="#0b1430" strokeWidth="5" />
              <path d={`M${win.x} ${win.y + win.h * 0.55} H${win.x + win.w}`} stroke="#0b1430" strokeWidth="4" />
            </g>
          ))}

          {/* kitap rafları */}
          {SHELVES.map((shelf, s) => (
            <g key={shelf.x}>
              <rect x={shelf.x} y="600" width={shelf.w} height="260" fill="#3a2a16" />
              {[0, 1, 2, 3].map((row) => (
                <g key={row}>
                  {Array.from({ length: Math.floor(shelf.w / 11) }, (_, b) => {
                    const height = 44 + ((b * 7 + row * 5 + s * 3) % 14)
                    return (
                      <rect
                        key={b}
                        x={shelf.x + 4 + b * 11}
                        y={600 + row * 64 + 60 - height}
                        width="9"
                        height={height}
                        fill={BOOK_COLOURS[(b + row * 2 + s) % BOOK_COLOURS.length]}
                      />
                    )
                  })}
                  <rect x={shelf.x} y={600 + row * 64 + 60} width={shelf.w} height="5" fill="#5c4320" />
                </g>
              ))}
            </g>
          ))}

          {/* yıldızlı halı */}
          <rect y="860" width="1440" height="40" fill="url(#rv-carpet)" />
          <g fill="#d0a166" opacity="0.6">
            {Array.from({ length: 24 }, (_, i) => (
              <circle key={i} cx={30 + i * 60} cy={872 + (i % 3) * 9} r="1.8" />
            ))}
          </g>
        </svg>

        {/* ---------- kubbe: dönen takımyıldız çarkı + göz kırpan yıldızlar ---------- */}
        <span className="rv-dome" style={at(0, 0, 1440, 352)}>
          <svg className="rv-wheel" viewBox="0 0 1000 1000">
            <g fill="#f3e3b4">
              {WHEEL_STARS.map((star, i) => (
                <circle key={i} cx={star.x} cy={star.y} r={star.r} />
              ))}
            </g>
            <g fill="none" stroke="#d0a166" strokeOpacity="0.55" strokeWidth="1.4">
              {CONSTELLATIONS.map((line, i) => (
                <polyline key={i} points={line.map((point) => point.join(',')).join(' ')} />
              ))}
            </g>
            <g fill="#fff6d8">
              {CONSTELLATIONS.flat().map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="3.2" />
              ))}
            </g>
            <circle cx="500" cy="500" r="470" fill="none" stroke="#d0a166" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="4 10" />
          </svg>
        </span>
        {TWINKLES.map((star, i) => (
          <span
            key={i}
            className="rv-twinkle"
            style={{
              ...at(star.x, star.y, star.size, star.size),
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}

        {/* ---------- orta pencere: kayan yıldız, ipek perdeler ---------- */}
        <span className="rv-window" style={at(610, 500, 220, 360)}>
          <i className="rv-shooting" />
          <i className="rv-shooting rv-shooting--late" />
        </span>
        <svg className="room-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <clipPath id="rv-spandrels">
              <path d={spandrels(CENTRE)} />
            </clipPath>
          </defs>
          <g clipPath="url(#rv-spandrels)">
            <rect y="380" width="1440" height="480" fill="url(#rv-wall)" />
            <path d="M0 500 H1440" stroke="#000" strokeOpacity="0.35" strokeWidth="2" />
          </g>
          <path
            d={arch({
              x: CENTRE.x - 10,
              y: CENTRE.y - 10,
              w: CENTRE.w + 20,
              h: CENTRE.h + 10,
            })}
            fill="none"
            stroke="#1b2850"
            strokeWidth="16"
          />
          <path d={arch(CENTRE)} fill="none" stroke="url(#rv-bronze)" strokeWidth="3" />
        </svg>
        <span className="rv-silk rv-silk--left" style={at(588, 492, 46, 368)} />
        <span className="rv-silk rv-silk--right" style={at(806, 492, 46, 368)} />

        {/* ay ışığı + içinde süzülen bronz toz */}
        <span className="rv-moonlight" style={at(470, 520, 500, 380)} />
        <span className="rv-motes" style={at(470, 520, 500, 380)}>
          {MOTES.map((mote, i) => (
            <i
              key={i}
              style={{
                left: `${mote.x}%`,
                top: `${mote.y}%`,
                animationDuration: `${mote.d}s`,
                animationDelay: `${mote.delay}s`,
              }}
            />
          ))}
        </span>

        {/* orta pencerede, bronz halkalı vitray madalyon: evin arması */}
        <RoomCrest house={house} className="rv-crest" style={at(684, 560, 72, 72)} />
      </div>
    </div>
  )
}

export default RavenclawRoom
