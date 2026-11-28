import { getDifficultyColor, getPotionColor, splitIngredients } from '../../data/potions'
import FavoriteButton from '../ui/FavoriteButton'

const DEFAULT_LIQUID = '#d9a441' // rengi bilinmeyen iksirler için kehribar (PotionCard ile aynı)

// Duman bulutları (x / y konum %, s boyut, d gecikme s) ve geçişteki kıvılcımlar (a açı, r mesafe)
const PUFFS = [
  { x: 50, y: 78, s: 1.2, d: 0 }, { x: 30, y: 70, s: 1, d: 0.05 }, { x: 70, y: 70, s: 1, d: 0.08 },
  { x: 40, y: 52, s: 1.15, d: 0.12 }, { x: 62, y: 50, s: 1.1, d: 0.15 }, { x: 50, y: 34, s: 1.2, d: 0.2 },
  { x: 32, y: 30, s: 0.9, d: 0.24 }, { x: 68, y: 28, s: 0.9, d: 0.26 }, { x: 50, y: 14, s: 0.85, d: 0.3 },
]
const SPARKS = Array.from({ length: 12 }, (_, i) => ({ a: i * 30, r: 7 + (i % 3) * 2.5 }))
// Açılış ritüelinde merkeze toplanan parçacıklar: a açı (derece), r uzaklık (rem), d gecikme (s), renk
const GATHER = Array.from({ length: 18 }, (_, i) => ({
  a: i * 20 + (i % 3) * 7,
  r: 11 + (i % 4) * 2.2,
  d: 0.55 + (i % 6) * 0.09,
  tone: i % 3 === 0 ? 'emerald' : 'gold',
}))
// Simya çemberindeki gezegen sembolleri (simyada metallerin işaretleri):
// ☉ altın, ☽ gümüş, ☿ cıva, ♀ bakır, ♂ demir, ♃ kalay, ♄ kurşun
const PLANETS = ['☉', '☽', '☿', '♀', '♂', '♃', '♄']
// Dört element üçgeni (ateş, su, hava, toprak): yukarı / aşağı bakan, çizgili / çizgisiz
const ELEMENTS = [
  { angle: 0, up: true, bar: false },
  { angle: 90, up: false, bar: false },
  { angle: 180, up: true, bar: true },
  { angle: 270, up: false, bar: true },
]

// Sıvının içinden yükselen baloncuklar (x: SVG koordinatı, r yarıçap, d gecikme, t süre)
const BUBBLES = [
  { x: 92, r: 4, d: 0, t: 3.2 }, { x: 118, r: 2.5, d: 1.1, t: 2.6 }, { x: 104, r: 3, d: 2, t: 3.6 },
  { x: 80, r: 2, d: 0.6, t: 2.9 }, { x: 128, r: 3.5, d: 1.6, t: 3.4 }, { x: 110, r: 1.8, d: 2.6, t: 2.4 },
]

// =========================================================
// PotionAtelier — The Enchanted Potion Atelier'nin merkezi: tek, büyük iksir şişesi
//
// Şişe bir <button>: tıklanınca / Enter / Space ile sıradaki iksir "demlenir".
// Geçiş (PotionsPage yönetir, data-phase ile CSS'e geçer):
//   rise  → şişenin etrafında duman yükselir ve şişeyi örter (~0.55 s)
//   veil  → duman şişeyi örterken iksir değişir (yeni API sayfası gerekiyorsa veri gelene kadar bekler)
//   clear → ışık patlaması + kıvılcımlar, duman dağılır, yeni iksir görünür (~0.65 s)
// Açılış ritüeli (awakening = true, ~2.9 s, yalnızca başka sayfadan gelince — PotionsPage):
//   simya çemberi çizilir → semboller ve halkalar döner → altın / zümrüt parçacıklar merkeze toplanır
//   → şişe yükselerek yerine oturur → sıvı, baloncuklar, cam yansımaları → etiket ve isim altın ışıkla belirir.
//   Duman YOK. Bu sırada şişe ve oklar tıklanamaz.
// Sıvı rengi API'deki "characteristics" metninden gelir (data/potions.js → getPotionColor).
//
// props: potion (gösterilen iksir ya da null), phase, onNext, onPrev, position ("Potion 3 of 168"),
//        status (yükleniyor / hata için şişe boş durur), children (durum mesajı: yükleniyor / hata / sonuç yok)
// =========================================================
function PotionAtelier({ potion, phase, awakening = false, onNext, onPrev, position, children }) {
  const liquid = potion ? (getPotionColor(potion.characteristics) ?? DEFAULT_LIQUID) : null
  const busy = Boolean(phase) || awakening

  return (
    <div className="pa-stage" data-phase={phase ?? undefined} style={liquid ? { '--liquid': liquid } : undefined}>
      {/* şişenin arkasındaki büyülü ışık (sıvının renginde) */}
      <span className="pa-aura" aria-hidden="true" />

      <div className="pa-bottle-wrap">
        {/* şişenin arkasındaki simya çemberi (açılışta çizilir, sonra sönük ve yavaşça döner) */}
        <AlchemyCircle />

        {/* açılış: merkeze toplanan parçacıklar ve genişleyen ışık halkaları (yalnızca açılışta) */}
        {awakening && (
          <span className="pa-gather" aria-hidden="true">
            {GATHER.map((mote, i) => (
              <i key={i} data-tone={mote.tone} style={{ '--a': `${mote.a}deg`, '--r': `${mote.r}rem`, '--d': `${mote.d}s` }} />
            ))}
            <b className="pa-gather__ring" />
            <b className="pa-gather__ring pa-gather__ring--late" />
          </span>
        )}

        <button
          type="button"
          className="pa-bottle"
          onClick={onNext}
          disabled={!potion || awakening}
          aria-disabled={busy || undefined}
          aria-label={potion ? `Brew the next potion — now showing ${potion.name}` : 'The bottle is empty'}
        >
          <BottleSvg filled={Boolean(potion)} />

          {/* şişenin üzerindeki altın işlemeli etiket */}
          {potion && (
            <span className="pa-label" aria-hidden="true">
              <span className="pa-label__name">{potion.name}</span>
              {potion.difficulty && <span className="pa-label__meta">{potion.difficulty}</span>}
            </span>
          )}
        </button>

        {/* geçiş dumanı, ışık patlaması ve kıvılcımlar (yalnızca süs) */}
        <span className="pa-smoke" aria-hidden="true">
          {PUFFS.map((puff, i) => (
            <i key={i} style={{ '--x': `${puff.x}%`, '--y': `${puff.y}%`, '--s': puff.s, '--d': `${puff.d}s` }} />
          ))}
          <b className="pa-flash" />
          {SPARKS.map((spark, i) => (
            <em key={i} style={{ '--a': `${spark.a}deg`, '--r': `${spark.r}rem` }} />
          ))}
        </span>
      </div>

      {/* şişenin altında: iksirin adı, etkisi, favori ve sırası */}
      <div className="pa-caption" aria-live="polite">
        {potion ? (
          <>
            <h2 className="pa-name text-gilded">{potion.name}</h2>
            <p className="pa-effect">{potion.effect ?? <span className="italic text-mist">No effect recorded</span>}</p>
            <div className="pa-controls">
              <button type="button" className="pa-step" onClick={onPrev} disabled={busy} aria-label="Previous potion">
                ‹
              </button>
              <span className="pa-position">{position}</span>
              <button type="button" className="pa-step" onClick={onNext} disabled={busy} aria-label="Next potion">
                ›
              </button>
              <FavoriteButton type="potion" item={potion} className="pa-favorite" />
            </div>
          </>
        ) : (
          children
        )}
      </div>
    </div>
  )
}

// Büyük cam şişe (SVG): sıvı, dalga, baloncuklar, cam yansımaları, altın boyunluk ve mantar tıpa.
// Renkler CSS'ten gelir (--liquid) → iksir değişince yalnızca değişken değişir.
function BottleSvg({ filled }) {
  // gövde: geniş omuzlu yuvarlak şişe; boyun 86–126 arası
  const body = 'M86 70 V104 C40 120 18 158 18 206 C18 262 58 300 106 300 C154 300 194 262 194 206 C194 158 172 120 126 104 V70 Z'

  return (
    <svg viewBox="0 0 212 320" className="pa-svg" aria-hidden="true">
      <defs>
        <clipPath id="pa-body">
          <path d={body} />
        </clipPath>
        <linearGradient id="pa-liquid-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="pa-stop-top" />
          <stop offset="1" className="pa-stop-bottom" />
        </linearGradient>
        <radialGradient id="pa-glass" cx="0.35" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.25" />
        </radialGradient>
        <linearGradient id="pa-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a5520" />
          <stop offset="0.35" stopColor="#f3d58a" />
          <stop offset="0.6" stopColor="#b8892f" />
          <stop offset="1" stopColor="#6a4a1a" />
        </linearGradient>
        <linearGradient id="pa-cork" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6e4a2a" />
          <stop offset="0.45" stopColor="#b88a5a" />
          <stop offset="1" stopColor="#5a3a20" />
        </linearGradient>
      </defs>

      {/* masadaki gölge */}
      <ellipse cx="106" cy="306" rx="74" ry="9" className="pa-shadow" />

      {/* camın içi: sıvı + dalga + baloncuklar (clipPath ile şişenin dışına taşmaz) */}
      <g clipPath="url(#pa-body)">
        <rect x="0" y="0" width="212" height="320" className="pa-glass-back" />
        {filled && (
          <>
            <g className="pa-liquid">
              {/* iki kat genişlikte dalga: yatay kaydıkça dikişsiz döner */}
              <path className="pa-wave pa-wave--back" d="M-212 172 q26 -10 53 0 t53 0 t53 0 t53 0 t53 0 t53 0 t53 0 t53 0 V330 H-212 Z" />
              <path className="pa-wave" d="M-212 176 q26 9 53 0 t53 0 t53 0 t53 0 t53 0 t53 0 t53 0 t53 0 V330 H-212 Z" />
            </g>
            <g className="pa-bubbles">
              {BUBBLES.map((bubble, i) => (
                <circle
                  key={i}
                  className="pa-bubble"
                  cx={bubble.x}
                  cy="290"
                  r={bubble.r}
                  style={{ '--d': `${bubble.d}s`, '--t': `${bubble.t}s` }}
                />
              ))}
            </g>
          </>
        )}
        <rect x="0" y="0" width="212" height="320" fill="url(#pa-glass)" />
      </g>

      {/* cam kontur ve yansımalar */}
      <path d={body} className="pa-glass-edge" />
      <g className="pa-glints">
        <path d="M44 170 C34 196 36 236 56 262" className="pa-highlight" />
        <path d="M58 152 C54 158 51 164 49 170" className="pa-highlight pa-highlight--soft" />
        <ellipse cx="150" cy="190" rx="7" ry="16" className="pa-spec" />
        <path d="M95 74 V100" className="pa-highlight pa-highlight--thin" />
      </g>

      {/* omuzdaki altın işleme */}
      <path d="M58 132 C80 120 132 120 154 132" className="pa-filigree" />
      <path d="M70 126 q8 -8 16 0 M126 126 q8 -8 16 0" className="pa-filigree pa-filigree--thin" />

      {/* boyunluk (koyu metal + altın) ve mantar tıpa */}
      <rect x="80" y="60" width="52" height="14" rx="4" fill="url(#pa-gold)" />
      <rect x="84" y="64" width="44" height="3" rx="1.5" className="pa-collar-line" />
      <path d="M88 60 L90 22 C90 16 122 16 122 22 L124 60 Z" fill="url(#pa-cork)" />
      <path d="M95 30 h4 M110 38 h5 M100 48 h3 M114 26 h3" className="pa-cork-grain" />
      <ellipse cx="106" cy="21" rx="16" ry="4" className="pa-cork-top" />
    </svg>
  )
}

// Simya çemberi (SVG, 400 × 400): altın çizgiler, zümrüt element üçgenleri, ametist halka.
// pathLength="1" → CSS her çizgiyi 0'dan 1'e "çizerek" gösterebilir (stroke-dashoffset).
function AlchemyCircle() {
  // merkez 200,200 etrafında, açısı (derece) ve yarıçapı verilen nokta
  const point = (angle, radius) => {
    const rad = ((angle - 90) * Math.PI) / 180
    return `${(200 + radius * Math.cos(rad)).toFixed(1)} ${(200 + radius * Math.sin(rad)).toFixed(1)}`
  }
  // altı köşeli yıldız = iki üçgen; içinde bir kare
  const triangle = (start) => `M${point(start, 150)} L${point(start + 120, 150)} L${point(start + 240, 150)} Z`
  const square = `M${point(45, 104)} L${point(135, 104)} L${point(225, 104)} L${point(315, 104)} Z`

  return (
    <svg viewBox="0 0 400 400" className="pa-circle" aria-hidden="true">
      {/* çizilerek oluşan altın geometri */}
      <g className="pa-circle__draw">
        <circle cx="200" cy="200" r="190" pathLength="1" />
        <circle cx="200" cy="200" r="168" pathLength="1" />
        <path d={triangle(0)} pathLength="1" />
        <path d={triangle(180)} pathLength="1" />
        <circle cx="200" cy="200" r="104" pathLength="1" />
        <path d={square} pathLength="1" />
        <circle cx="200" cy="200" r="52" pathLength="1" />
      </g>

      {/* dış halka: gezegen sembolleri + ince çentikler (saat yönünde döner) */}
      <g className="pa-circle__ring pa-circle__ring--outer">
        <circle cx="200" cy="200" r="179" className="pa-circle__ticks" />
        {PLANETS.map((glyph, i) => (
          <text
            key={glyph}
            x="200"
            y="200"
            transform={`rotate(${i * (360 / PLANETS.length)} 200 200) translate(0 -179)`}
            className="pa-circle__glyph"
          >
            {glyph}
          </text>
        ))}
      </g>

      {/* iç halka: ametist kesikli halka + zümrüt element üçgenleri (ters yönde döner) */}
      <g className="pa-circle__ring pa-circle__ring--inner">
        <circle cx="200" cy="200" r="128" className="pa-circle__amethyst" />
        {ELEMENTS.map((element) => (
          <g key={element.angle} transform={`rotate(${element.angle} 200 200) translate(200 72)`} className="pa-circle__element">
            <path d={element.up ? 'M0 -9 L8 6 L-8 6 Z' : 'M0 9 L8 -6 L-8 -6 Z'} />
            {element.bar && <path d="M-5 0 H5" />}
          </g>
        ))}
      </g>
    </svg>
  )
}

// Şişenin yanındaki simya notları: yalnızca API'de değeri olan alanlar
export function PotionNotes({ potion }) {
  const ingredients = splitIngredients(potion.ingredients)
  const difficultyColor = getDifficultyColor(potion.difficulty)

  const notes = [
    potion.difficulty && { id: 'difficulty', label: 'Difficulty', body: potion.difficulty, dot: difficultyColor ?? '#a89d8a' },
    potion.characteristics && { id: 'characteristics', label: 'Characteristics', body: potion.characteristics },
    potion.time && { id: 'time', label: 'Brewing time', body: potion.time },
    potion.side_effects && { id: 'side-effects', label: 'Side effects', body: potion.side_effects },
    potion.inventors && { id: 'inventors', label: 'Inventors', body: potion.inventors },
    potion.manufacturers && { id: 'manufacturers', label: 'Manufacturers', body: potion.manufacturers },
  ].filter(Boolean)

  return (
    <div className="pa-notes">
      {notes.map((note) => (
        <section key={note.id} className="pa-note" data-note={note.id}>
          <h3 className="pa-note__label">
            {note.dot && <span className="pa-note__dot" style={{ background: note.dot }} aria-hidden="true" />}
            {note.label}
          </h3>
          <p className="pa-note__body">{note.body}</p>
        </section>
      ))}

      {ingredients.length > 0 && (
        <section className="pa-note pa-note--ingredients" data-note="ingredients">
          <h3 className="pa-note__label">Ingredients</h3>
          <ul className="pa-ingredients">
            {ingredients.map((ingredient, i) => (
              <li key={`${i}-${ingredient}`}>{ingredient}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export default PotionAtelier
