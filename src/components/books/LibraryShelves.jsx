import { Link } from 'react-router-dom'
import { BOOK_COLORS, ROMAN_NUMERALS, getYear, splitTitle } from '../../data/books'

// =========================================================
// LibraryShelves — The Enchanted Library'nin kütüphane salonu
//
// İki uzun ceviz kitaplık (sol ve sağ duvar) perspektifle derinlere uzanan bir koridor oluşturur;
// koridorun sonunda kemerli bir pencere ve tonozlu tavan. Işık mumlardan gelir.
// Süs kitapları gerçek kütüphanelerdeki gibi takımlar hâlinde dizilir: aynı deriden 2–6 cilt,
// farklı sırt tasarımları (kabartma şeritler, yaldız çerçeve, etiket), yıpranmış kenarlar,
// yaslanmış ciltler ve yatay yığınlar. Hepsi yalnızca görsel (aria-hidden).
// 7 gerçek kitap sol duvarın yakın tarafında; kalınlıkları sayfa sayılarından gelir.
// Gerçek kitaplar <Link>: tıklanınca / Enter ile /books/:slug → BooksPage kitabı raftan çıkarır.
//
// props: books (çıkış sırasına göre 7 kitap ya da yüklenirken []), outSlug (raftan çıkmış kitabın slug'ı)
// =========================================================

const ROWS = 5
const WALL_WIDTH = 1050 // px (duvarın kendi düzleminde)

// Gerçek kitapların sol duvardaki yeri: [raf, sıra] — yakın tarafta, farklı raflarda
const SLOTS = [
  [1, 1],
  [3, 3],
  [0, 4],
  [2, 6],
  [4, 2],
  [1, 8],
  [3, 9],
]

// Eski deri ve kumaş cilt renkleri
const LEATHER = ['#4a1f18', '#5c2a1c', '#3b2416', '#2e3322', '#22302c', '#1f2a3a', '#3a2238', '#5a3a22', '#2b2420', '#6a4a2c', '#40281e', '#273b33', '#552019', '#33281f']
// Sırt tasarımları (index.css → .lib-spine[data-style])
const STYLES = ['ribs', 'gilt', 'label', 'plain', 'cloth']

// Basit tekrarlanabilir sayı üreteci: aynı tohum → raflar her açılışta aynı görünür
function seededRandom(seed) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return (value - 1) / 2147483646
  }
}

// Rafın içindeki kullanılabilir genişlik: duvar − kitaplık kenarları (2 × 24) − raf iç boşluğu (2 × 16) − küçük pay
const SHELF_SPACE = WALL_WIDTH - 48 - 32 - 8
// Bir gerçek kitabın raftaki en fazla yeri (en kalın cilt ≈ 65 px + 1 px aralık)
const REAL_BOOK_SPACE = 67

// Yatay yığın: üst üste yatırılmış 2–4 kitap
function makeStack(random) {
  const count = 2 + Math.floor(random() * 3)
  const books = Array.from({ length: count }, () => ({
    w: 46 + Math.round(random() * 26),
    t: 9 + Math.round(random() * 7),
    c: LEATHER[Math.floor(random() * LEATHER.length)],
  }))
  return { type: 'stack', books }
}

// Bir öğenin raftaki genişliği (CSS ile aynı: kitaplar arası 1 px, yığının yanlarında 6'şar px boşluk)
function itemWidth(item) {
  if (item.type === 'stack') return Math.max(...item.books.map((b) => b.w)) + 4 + 12 + 1
  return item.w + 1
}

// Bir raf: takımlar (aynı renk + tasarım, benzer boy), ara sıra yatay yığın, boşluk ve yaslanmış cilt.
// space: rafa sığacak toplam genişlik → kitaplar asla kitaplığın kenarından taşmaz
function buildShelf(random, space) {
  const items = []
  let used = 0
  // sığarsa ekle; sığmazsa raf dolmuştur
  const add = (item) => {
    if (used + itemWidth(item) > space) return false
    items.push(item)
    used += itemWidth(item)
    return true
  }
  let full = false
  while (!full) {
    const roll = random()
    if (roll < 0.1) {
      full = !add(makeStack(random))
    } else if (roll < 0.13) {
      full = !add({ type: 'gap', w: 14 + Math.round(random() * 30) })
    } else {
      // takım: aynı deri ve tasarım, boylar birbirine yakın
      const count = 2 + Math.floor(random() * 5)
      const color = LEATHER[Math.floor(random() * LEATHER.length)]
      const style = STYLES[Math.floor(random() * STYLES.length)]
      const height = 64 + Math.round(random() * 28)
      const width = 14 + Math.round(random() * 18)
      for (let i = 0; i < count && !full; i += 1) {
        const w = width + Math.round(random() * 8 - 4)
        // takımın sonundaki cilt bazen sağdaki boşluğa doğru yaslanır
        const lean = i === count - 1 && random() < 0.2 ? 5 + Math.round(random() * 7) : 0
        full = !add({
          type: 'book',
          w,
          h: Math.min(97, height + Math.round(random() * 6 - 3)),
          c: color,
          style,
          worn: random() < 0.35,
          lean,
        })
        // yaslanan kitabın üst ucu bu boşluğa uzanır
        if (!full && lean) full = !add({ type: 'gap', w: 18 })
      }
    }
  }
  // her rafta en az bir yatay yığın olsun (gerçek kütüphanelerdeki gibi): yer açılana kadar sondan kitap çıkarılır
  if (!items.some((item) => item.type === 'stack')) {
    const stack = makeStack(random)
    while (used + itemWidth(stack) > space) used -= itemWidth(items.pop())
    items.splice(Math.min(items.length, 12 + Math.floor(random() * 12)), 0, stack)
  }
  return items
}

// Raflar bir kez hesaplanır (render başına değil). Sol duvarda gerçek kitapların yeri önceden ayrılır.
const random = seededRandom(11)
const realBooksOnRow = (row) => SLOTS.filter(([slotRow]) => slotRow === row).length
const LEFT_SHELVES = Array.from({ length: ROWS }, (_, row) => buildShelf(random, SHELF_SPACE - realBooksOnRow(row) * REAL_BOOK_SPACE))
const RIGHT_SHELVES = Array.from({ length: ROWS }, () => buildShelf(random, SHELF_SPACE))

// Mumlar (salonda süzülür) ve duvarlara vuran ışık halkaları: x / y konum %, ölçek, gecikme
// (y, --lib-drop ile çarpılır: başlığa yer açmak için ufuk aşağı inince mumlar da onunla iner; masaüstünde 1 → değişmez)
const CANDLES = [
  { x: 18, y: 18, scale: 1.1, delay: '0s' },
  { x: 33, y: 30, scale: 0.75, delay: '-2.5s' },
  { x: 44, y: 24, scale: 0.5, delay: '-4s' },
  { x: 58, y: 27, scale: 0.55, delay: '-1.5s' },
  { x: 76, y: 16, scale: 1, delay: '-3.2s' },
]
const GLOWS = [
  { x: 14, y: 30, s: 1.2 },
  { x: 32, y: 44, s: 0.8 },
  { x: 70, y: 40, s: 0.9 },
  { x: 86, y: 26, s: 1.1 },
]
const MOTES = Array.from({ length: 14 }, (_, i) => ({ x: 8 + ((i * 37) % 84), y: 18 + ((i * 53) % 70), d: (i % 7) * -2.1 }))

// Gerçek kitapların çevresindeki altın simler: x / y konum % (sırta göre), saçılma yönü px, gecikme sn.
// "twinkle" olanlar yerinde hafifçe parlar; "scatter" olanlar kitap dikkat çektiği anda etrafa saçılır.
const SPARKS = [
  { kind: 'twinkle', x: -12, y: 22, d: 0 },
  { kind: 'twinkle', x: 108, y: 48, d: -1.3 },
  { kind: 'twinkle', x: 40, y: -6, d: -2.4 },
  { kind: 'scatter', x: 20, y: 12, dx: -16, dy: -22 },
  { kind: 'scatter', x: 82, y: 30, dx: 18, dy: -14 },
  { kind: 'scatter', x: 50, y: 4, dx: 2, dy: -30 },
  { kind: 'scatter', x: 10, y: 60, dx: -20, dy: -6 },
]

// Kemerli Gotik pencere: koyu ahşap çerçeve, taş oyma (üç sivri kemerli bölme, gül pencere),
// köşelerde soluk vitray, kurşun kafes ve camın ardında ay. Renkler index.css'teki değişkenlerden (Nox/Lumos).
function GothicWindow() {
  // vitray parçaları: gül penceredeki altı yaprak
  const petals = [0, 60, 120, 180, 240, 300]
  const petalColors = ['ruby', 'sapphire', 'emerald', 'ruby', 'sapphire', 'amber']
  return (
    <svg className="lib-window" viewBox="0 0 200 400" aria-hidden="true">
      <defs>
        <linearGradient id="lib-win-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="lib-window__sky-top" />
          <stop offset="0.6" className="lib-window__sky-mid" />
          <stop offset="1" className="lib-window__sky-low" />
        </linearGradient>
        <radialGradient id="lib-win-moon">
          <stop offset="0" className="lib-window__moon-core" />
          <stop offset="0.35" className="lib-window__moon-halo" />
          <stop offset="1" className="lib-window__moon-fade" />
        </radialGradient>
        <linearGradient id="lib-win-wood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#120a05" />
          <stop offset="0.5" stopColor="#3a2414" />
          <stop offset="1" stopColor="#120a05" />
        </linearGradient>
        {/* kurşun kafes: ince elmas desen */}
        <pattern id="lib-win-lead" width="14" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 10 L7 0 L14 10 L7 20 Z" fill="none" className="lib-window__lead" strokeWidth="0.6" />
        </pattern>
        <clipPath id="lib-win-glass-clip">
          <path d="M14 392 V150 A130 130 0 0 1 100 28 A130 130 0 0 1 186 150 V392 Z" />
        </clipPath>
      </defs>

      {/* çerçeve: oymalı koyu ahşap */}
      <path d="M2 400 V150 A142 142 0 0 1 100 14 A142 142 0 0 1 198 150 V400 Z" fill="url(#lib-win-wood)" />
      <path d="M9 396 V150 A135 135 0 0 1 100 21 A135 135 0 0 1 191 150 V396" fill="none" stroke="#6a4a2a" strokeWidth="1" opacity="0.6" />

      {/* cam: gece göğü, ay ve kurşun kafes */}
      <g clipPath="url(#lib-win-glass-clip)">
        <rect width="200" height="400" fill="url(#lib-win-sky)" />
        <circle cx="146" cy="232" r="62" fill="url(#lib-win-moon)" />
        <rect width="200" height="400" fill="url(#lib-win-lead)" />
      </g>

      {/* vitray: gül pencere yaprakları, yan daireler, bölme başlıkları */}
      <g className="lib-window__stained">
        {petals.map((angle, i) => (
          <ellipse key={angle} cx="100" cy="72" rx="7" ry="13" transform={`rotate(${angle} 100 86)`} className={`lib-window__glass--${petalColors[i]}`} />
        ))}
        <circle cx="100" cy="86" r="6" className="lib-window__glass--amber" />
        <circle cx="50" cy="132" r="9" className="lib-window__glass--emerald" />
        <circle cx="150" cy="132" r="9" className="lib-window__glass--ruby" />
        <path d="M18 196 A44 44 0 0 1 42.5 158 A44 44 0 0 1 67 196 Z" className="lib-window__glass--sapphire" />
        <path d="M75 186 A44 44 0 0 1 100 148 A44 44 0 0 1 125 186 Z" className="lib-window__glass--ruby" />
        <path d="M133 196 A44 44 0 0 1 157.5 158 A44 44 0 0 1 182 196 Z" className="lib-window__glass--emerald" />
      </g>

      {/* taş/ahşap oyma (tracery): bölmeler, sivri başlıklar, gül pencere, kayıt */}
      <g className="lib-window__tracery" fill="none">
        <path d="M71 392 V200 M129 392 V200" strokeWidth="5" />
        <path d="M14 205 A46 46 0 0 1 42.5 152 A46 46 0 0 1 71 205 M71 195 A46 46 0 0 1 100 142 A46 46 0 0 1 129 195 M129 205 A46 46 0 0 1 157.5 152 A46 46 0 0 1 186 205" strokeWidth="3.5" />
        <circle cx="100" cy="86" r="34" strokeWidth="4" />
        {petals.map((angle) => (
          <ellipse key={angle} cx="100" cy="72" rx="8" ry="14" transform={`rotate(${angle} 100 86)`} strokeWidth="1.6" />
        ))}
        <circle cx="50" cy="132" r="11" strokeWidth="2.5" />
        <circle cx="150" cy="132" r="11" strokeWidth="2.5" />
        <path d="M14 300 H186" strokeWidth="3.5" />
      </g>
      {/* ince altın işleme ve pencere eşiği */}
      <path d="M14 392 V150 A130 130 0 0 1 100 28 A130 130 0 0 1 186 150 V392" fill="none" className="lib-window__gilt" strokeWidth="1" />
      <rect x="0" y="390" width="200" height="10" fill="#4a3018" />
    </svg>
  )
}

function LibraryShelves({ books, outSlug }) {
  return (
    <div className="lib-scene">
      {/* salon: tonozlu tavan, koridorun sonunda kemerli pencere, zemin (yalnızca süs) */}
      <div className="lib-hall" aria-hidden="true">
        <span className="lib-hall__vault" />
        <span className="lib-hall__end">
          <GothicWindow />
        </span>
        {/* pencereden süzülen ay ışığı: yumuşak huzmeler ve zemindeki ışık */}
        <span className="lib-hall__moonlight" />
        <span className="lib-hall__floor" />
      </div>

      <div className="lib-wall lib-wall--left">
        <Bookcase shelves={LEFT_SHELVES} books={books} outSlug={outSlug} />
      </div>
      <div className="lib-wall lib-wall--right" aria-hidden="true">
        <Bookcase shelves={RIGHT_SHELVES} books={[]} />
      </div>

      {/* mum ışığı: duvarlara vuran sıcak ışık, süzülen mumlar, toz zerreleri (yalnızca süs) */}
      <div className="lib-light" aria-hidden="true">
        {GLOWS.map((glow) => (
          <span key={glow.x} className="lib-light__glow" style={{ left: `${glow.x}%`, top: `calc(${glow.y}% * var(--lib-drop, 1))`, '--s': glow.s }} />
        ))}
        {CANDLES.map((candle) => (
          <span
            key={candle.x}
            className="candle lib-candle"
            style={{ left: `${candle.x}%`, top: `calc(${candle.y}% * var(--lib-drop, 1))`, '--scale': candle.scale, animationDuration: '8s', animationDelay: candle.delay }}
          >
            <span className="candle-flame" />
            <span className="candle-body" />
          </span>
        ))}
        {MOTES.map((mote, i) => (
          <i key={i} className="lib-light__mote" style={{ left: `${mote.x}%`, top: `${mote.y}%`, animationDelay: `${mote.d}s` }} />
        ))}
      </div>
    </div>
  )
}

// Bir kitaplık: taç silme, 5 raf (her biri kalın bir tahta), kaide
function Bookcase({ shelves, books, outSlug }) {
  return (
    <div className="lib-case">
      <span className="lib-case__crown" aria-hidden="true" />
      {shelves.map((shelf, rowIndex) => {
        const items = [...shelf]
        // gerçek kitapları raftaki yerlerine yerleştir
        SLOTS.forEach(([row, position], bookIndex) => {
          if (row === rowIndex && books[bookIndex]) items.splice(position, 0, { type: 'real', bookIndex })
        })
        return (
          <div key={rowIndex} className="lib-shelf">
            {items.map((item, i) => {
              if (item.type === 'real') {
                const book = books[item.bookIndex]
                return <RealSpine key={book.id} book={book} index={item.bookIndex} isOut={book.slug === outSlug} tabIndex={outSlug ? -1 : undefined} />
              }
              if (item.type === 'gap') return <span key={i} className="lib-gap" style={{ '--w': `${item.w}px` }} aria-hidden="true" />
              if (item.type === 'stack') {
                return (
                  <span key={i} className="lib-stack" aria-hidden="true">
                    {item.books.map((b, j) => (
                      <i key={j} style={{ '--w': `${b.w}px`, '--t': `${b.t}px`, '--c': b.c }} />
                    ))}
                  </span>
                )
              }
              return (
                <span
                  key={i}
                  aria-hidden="true"
                  className="lib-spine"
                  data-style={item.style}
                  data-worn={item.worn || undefined}
                  data-lean={item.lean ? 'true' : undefined}
                  style={{ '--w': `${item.w}px`, '--h': `${item.h}%`, '--c': item.c, '--lean': `${item.lean}deg` }}
                />
              )
            })}
          </div>
        )
      })}
      <span className="lib-case__plinth" aria-hidden="true" />
    </div>
  )
}

// Gerçek kitap: kendi rengi, altın işlemeler, Roma rakamı; kalınlığı sayfa sayısından
function RealSpine({ book, index, isOut, tabIndex }) {
  const { main } = splitTitle(book.title)
  // sırtta yer dar: baştaki "the" atılır ("the Goblet of Fire" → "Goblet of Fire"); tam ad aria-label'da
  const spineTitle = main.replace(/^the /i, '')
  const roman = ROMAN_NUMERALS[index]
  const year = getYear(book.release_date)
  // 223 sayfa ≈ 52 px, 766 sayfa ≈ 65 px kalınlık; kalın kitaplar biraz daha uzun
  const width = Math.round(46 + (book.pages ?? 300) / 40)
  const height = Math.min(100, Math.round(93 + (book.pages ?? 300) / 110))

  return (
    <Link
      to={`/books/${book.slug}`}
      className="lib-spine lib-spine--real"
      tabIndex={tabIndex}
      data-spine={book.slug}
      data-out={isOut || undefined}
      data-call={index % 3} // dikkat çekme hareketi: 0 öne çıkar, 1 zıplar, 2 parlar
      aria-label={`Book ${roman}: ${book.title}${year ? ` (${year})` : ''}`}
      style={{
        '--c': BOOK_COLORS[index % BOOK_COLORS.length],
        '--w': `${width}px`,
        '--h': `${height}%`,
        '--delay': `${1.5 + index * 2.6}s`,
        '--i': index, // giriş animasyonunda altın yazıların sırası
      }}
    >
      {/* görünmez dokunma alanı: küçük ekranda ince sırtın yanlarına taşar (görünüm değişmez; index.css → .lib-spine__hit) */}
      <span className="lib-spine__hit" aria-hidden="true" />
      <span className="lib-spine__band" aria-hidden="true" />
      <span className="lib-spine__title" aria-hidden="true">
        {spineTitle}
      </span>
      <span className="lib-spine__no" aria-hidden="true">
        {roman}
      </span>
      {/* büyü: altın simler ve kitabın çevresinden yayılan hafif ışık dalgası (yalnızca süs) */}
      <span className="lib-spine__magic" aria-hidden="true">
        {SPARKS.map((spark, i) => (
          <i
            key={i}
            data-kind={spark.kind}
            style={{
              left: `${spark.x}%`,
              top: `${spark.y}%`,
              '--dx': `${spark.dx ?? 0}px`,
              '--dy': `${spark.dy ?? 0}px`,
              animationDelay: spark.kind === 'twinkle' ? `${spark.d - index * 0.7}s` : undefined,
            }}
          />
        ))}
      </span>
    </Link>
  )
}

export default LibraryShelves
