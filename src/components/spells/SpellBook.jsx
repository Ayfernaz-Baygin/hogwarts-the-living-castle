import { useEffect, useEffectEvent, useState } from 'react'
import { getLightColor, getSpellSchool, parseIncantation } from '../../data/spells'
import { PAGE_SIZE } from '../../api/client'
import FavoriteButton from '../ui/FavoriteButton'
import SpellSigil from './SpellSigil'
import { useSpellSmokeHeld } from '../magic/spellSmokeContext'

// Bir kitap sayfasında kaç büyü yazılı (ferah ve okunabilir kalsın diye az)
const SPELLS_PER_PAGE = 2
// Bir API sayfası (24 büyü) kitapta kaç sayfa tutar → 12
const PAGES_PER_CHAPTER = PAGE_SIZE / SPELLS_PER_PAGE
// Açılış animasyonunun toplam süresi (ms): bekleme 0.7 s + kapak 1.8 s + son ışık 0.6 s
const OPENING_MS = 3100

// Açılışta kitabın arasından yükselen zerreler ve semboller: x (%), d gecikme (s)
const OPENING_MOTES = [
  { x: 46, d: 1.0 }, { x: 52, d: 1.15 }, { x: 49, d: 1.3 }, { x: 55, d: 1.45 },
  { x: 44, d: 1.55 }, { x: 51, d: 1.7 }, { x: 47, d: 1.85 }, { x: 54, d: 2.0 },
]
const OPENING_RUNES = [
  { x: 40, d: 1.3, g: '✦' },
  { x: 58, d: 1.55, g: 'ᚠ' },
  { x: 48, d: 1.8, g: '☽' },
]
const GOLD = '#c9a45c' // ışık rengi yoksa Hogwarts altını

const matches = (query) => typeof window !== 'undefined' && window.matchMedia(query).matches
const reducedMotion = () => matches('(prefers-reduced-motion: reduce)')

// [a, b, c, d, e] → [[a, b, c], [d, e]]
function toPages(spells) {
  const pages = []
  for (let i = 0; i < spells.length; i += SPELLS_PER_PAGE) pages.push(spells.slice(i, i + SPELLS_PER_PAGE))
  return pages
}

// =========================================================
// SpellBook — The Living Spellbook: büyüler devasa, açık bir kitabın sayfalarında
//
// Sayfa düzeni (gerçek pagination korunur):
//   API'nin bir sayfası ("chapter") = 24 büyü = 12 kitap sayfası (her birinde 2 büyü)
//   Masaüstünde iki sayfa açık durur (sol + sağ), dar ekranda tek sayfa.
//   Son açık sayfadan sonra çevrilince bir sonraki API sayfası istenir (?page=2 …).
//
// Açılış (yalnızca ilk girişte, bir kez):
//   Kitap kapalı ve ortada başlar; deri kapak 3D olarak açılırken kitap yerine kayar,
//   arasından altın ışık, zerreler ve semboller yükselir. "opening" bitince kapak DOM'dan kalkar
//   → arama, filtre ya da sayfa çevirme açılışı asla tekrar oynatamaz. "Hareketi azalt": doğrudan açık kitap.
//
// Sayfa çevirme (CSS 3D):
//   Yeni konum HEMEN kaydedilir (onTurn / onChapter) → alttaki sayfalar yeni içeriği gösterir.
//   Üstte bir "yaprak" (leaf) eski sayfayı taşıyarak sırtın etrafında döner; arka yüzünde yeni sayfa vardır.
//   Yaprak dönerken, henüz kapanmamış taraf eski içeriği göstermeye devam eder (turn.old).
//   Animasyon bitince (animationend) yaprak kalkar. "Hareketi azalt" açıksa yaprak hiç kullanılmaz.
//
// props:
//   spells     → bu API sayfasının büyüleri (yüklenirken null)
//   page, lastPage → gerçek pagination (URL'deki ?page)
//   startPage  → açık olan ilk kitap sayfası (bu API sayfası içinde, 0'dan) ya da 'last'
//   firstNumber → spells[0]'ın arşiv numarası (Nº)
//   totalRecords → toplam büyü sayısı (sayfa numarası etiketi için)
//   onTurn(start)          → aynı API sayfasında başka sayfalara geç
//   onChapter(page, start) → başka bir API sayfasına geç (start: 0 ya da 'last')
//   tabs    → kitabın üst kenarındaki bölüm ayraçları (kategori filtresi)
//   overlay → sayfaların üstünde gösterilecek durum (yükleniyor / hata / sonuç yok)
// =========================================================
function SpellBook({ spells, page, lastPage, startPage, firstNumber, totalRecords, onTurn, onChapter, tabs, overlay }) {
  // geniş ekranda iki sayfa, dar ekranda tek sayfa (ekran boyutu değişince güncellenir)
  const [twoPages, setTwoPages] = useState(() => matches('(min-width: 768px)'))
  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)')
    const update = (event) => setTwoPages(event.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  // çevrilmekte olan yaprak: { id, dir: 'next' | 'prev', old: { left, right } } ya da null
  const [turn, setTurn] = useState(null)

  // açılış: sayfa ilk kurulduğunda true (hareketi azalt açıksa hiç başlamaz), süre dolunca false
  const [opening, setOpening] = useState(() => !reducedMotion())
  // Spells'e girişteki duman (SpellSmoke.jsx) ekranı örterken kapalı kitap bekler;
  // duman dağılmaya başlayınca açılış başlar → iki animasyon üst üste binmez
  const smokeHeld = useSpellSmokeHeld()
  const held = opening && smokeHeld
  useEffect(() => {
    if (!opening || smokeHeld) return
    const timer = setTimeout(() => setOpening(false), OPENING_MS)
    return () => clearTimeout(timer)
  }, [opening, smokeHeld])

  const perView = twoPages ? 2 : 1
  const pages = spells ? toPages(spells) : []
  const lastStart = pages.length > 0 ? Math.floor((pages.length - 1) / perView) * perView : 0
  const start = startPage === 'last' ? lastStart : Math.min(Math.floor(startPage / perView) * perView, lastStart)

  // i. kitap sayfasının içeriği (yüklenirken null → boş parşömen)
  const pageAt = (i) =>
    spells && {
      spells: pages[i] ?? [],
      folio: (page - 1) * PAGES_PER_CHAPTER + i + 1, // kitabın baştan sayfa numarası
      firstNo: firstNumber + i * SPELLS_PER_PAGE,
    }

  const canPrev = Boolean(spells) && (start > 0 || page > 1)
  const canNext = Boolean(spells) && (start + perView < pages.length || page < lastPage)
  const totalFolios = Math.max(1, Math.ceil(totalRecords / SPELLS_PER_PAGE))

  const turnPage = (dir) => {
    if (opening || turn || (dir === 'next' ? !canNext : !canPrev)) return
    const old = { left: pageAt(start), right: twoPages ? pageAt(start + 1) : null }

    if (dir === 'next') {
      if (start + perView < pages.length) onTurn(start + perView)
      else onChapter(page + 1, 0)
    } else if (start > 0) onTurn(start - perView)
    else onChapter(page - 1, 'last')

    if (!reducedMotion()) setTurn({ id: Date.now(), dir, old })
  }

  // klavye: ← önceki, → sonraki (yazı alanındayken ok tuşları imleci hareket ettirir → dokunma)
  const onKey = useEffectEvent((event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return
    if (event.key === 'ArrowRight') turnPage('next')
    if (event.key === 'ArrowLeft') turnPage('prev')
  })
  useEffect(() => {
    const handler = (event) => onKey(event)
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // görünen sayfalar: yaprak dönerken, kapanmamış taraf eski sayfayı gösterir
  const left = turn?.dir === 'next' && twoPages ? turn.old.left : pageAt(start)
  const right = turn?.dir === 'prev' ? turn.old.right : pageAt(start + 1)
  const single = turn?.dir === 'prev' ? turn.old.left : pageAt(start)

  // yaprağın iki yüzü
  let leaf = null
  if (turn) {
    if (twoPages && turn.dir === 'next') leaf = { side: 'right', front: turn.old.right, back: pageAt(start) }
    else if (twoPages) leaf = { side: 'left', front: turn.old.left, back: pageAt(start + 1) }
    else if (turn.dir === 'next') leaf = { side: 'single', front: turn.old.left, back: null }
    else leaf = { side: 'single-return', front: pageAt(start), back: null }
  }

  const firstFolio = pageAt(start)?.folio
  const folioLabel = !firstFolio ? '' : twoPages && pages.length > start + 1 ? `Pages ${firstFolio}–${firstFolio + 1}` : `Page ${firstFolio}`

  return (
    <div className="lb-wrap">
      <div
        className="lb-book"
        data-pages={twoPages ? 2 : 1}
        data-turning={turn ? turn.dir : undefined}
        data-opening={opening ? 'true' : undefined}
        data-held={held ? 'true' : undefined}
      >
        {/* bölüm ayraçları (kategoriler) kitabın üst kenarından çıkar */}
        {tabs && <div className="lb-tabs">{tabs}</div>}

        <div className="lb-spread">
          {twoPages ? (
            <>
              <BookPage side="left" page={left} />
              <BookPage side="right" page={right} />
            </>
          ) : (
            <BookPage side="single" page={single} />
          )}

          {/* çevrilen yaprak: ekran okuyucu ve klavye için yok sayılır (inert) */}
          {leaf && (
            <div
              key={turn.id}
              className={`lb-leaf lb-leaf--${leaf.side}`}
              aria-hidden="true"
              inert
              onAnimationEnd={(event) => event.target === event.currentTarget && setTurn(null)}
            >
              <div className="lb-leaf__face">
                <BookPage side={leaf.side === 'left' ? 'left' : leaf.side === 'right' ? 'right' : 'single'} page={leaf.front} />
              </div>
              <div className="lb-leaf__face lb-leaf__face--back">
                <BookPage side={leaf.side === 'left' ? 'right' : leaf.side === 'right' ? 'left' : 'single'} page={leaf.back} />
              </div>
            </div>
          )}

          {/* sayfa köşeleri: tıklanınca sayfa çevrilir */}
          {canPrev && (
            <button type="button" className="lb-corner lb-corner--prev" onClick={() => turnPage('prev')} aria-label="Turn back to the previous pages">
              <span aria-hidden="true">‹</span>
            </button>
          )}
          {canNext && (
            <button type="button" className="lb-corner lb-corner--next" onClick={() => turnPage('next')} aria-label="Turn to the next pages">
              <span aria-hidden="true">›</span>
            </button>
          )}

          {overlay && <div className="lb-overlay">{overlay}</div>}
        </div>

        {/* açılış: kapalı kitabın deri kapağı ve arasından yükselen ışık (yalnızca süs, bir kez) */}
        {opening && (
          <>
            <div className="lb-cover" aria-hidden="true">
              <div className="lb-cover__front">
                {['tl', 'tr', 'bl', 'br'].map((corner) => (
                  <svg key={corner} viewBox="0 0 32 32" className={`lb-cover__corner lb-cover__corner--${corner}`}>
                    <path d="M2 30V12C2 6 6 2 12 2h18" />
                    <path d="M7 30V14c0-4 3-7 7-7h16" />
                    <path d="M12 12.5a2 2 0 1 0 0 .01" />
                  </svg>
                ))}
                <p className="lb-cover__title">The Living Spellbook</p>
                <CoverCrest />
                <p className="lb-cover__motto">Hogwarts Library</p>
              </div>
              <div className="lb-cover__inside" />
            </div>
            <div className="lb-opening" aria-hidden="true">
              <span className="lb-opening__beam" />
              {OPENING_MOTES.map((mote, i) => (
                <i key={i} style={{ '--x': `${mote.x}%`, '--d': `${mote.d}s` }} />
              ))}
              {OPENING_RUNES.map((rune) => (
                <b key={rune.g} style={{ '--x': `${rune.x}%`, '--d': `${rune.d}s` }}>
                  {rune.g}
                </b>
              ))}
            </div>
          </>
        )}
      </div>

      {/* kitabın altında: hangi sayfalar açık + klavye ipucu */}
      {spells && spells.length > 0 && (
        <p className="lb-status" aria-live="polite">
          {folioLabel} <span className="text-mist">of {totalFolios}</span>
          <span className="lb-status__keys" aria-hidden="true"> · ← → to turn</span>
        </p>
      )}
    </div>
  )
}

// Kitabın tek bir sayfası: parşömen, kenar süsleri, büyüler ve altta sayfa numarası
function BookPage({ side, page }) {
  return (
    <div className={`lb-page lb-page--${side}`}>
      <span className="lb-page__rule" aria-hidden="true" />
      {page && page.spells.length > 0 && (
        <ul className="lb-spells">
          {page.spells.map((spell, i) => (
            <SpellEntry key={spell.id} spell={spell} number={page.firstNo + i} />
          ))}
        </ul>
      )}
      {/* tek sayıda sayfası olan bölümün sonundaki karşı sayfa: numarasız "son" süsü */}
      {page && page.spells.length === 0 && (
        <p className="lb-page__end" aria-hidden="true">
          <span>✦</span>
          Finis
        </p>
      )}
      {/* sayfa numarası yalnızca yazılı sayfalarda (kitabın sonundaki boş sayfa numarasız kalır) */}
      {page && page.spells.length > 0 && <span className="lb-folio">{page.folio}</span>}
    </div>
  )
}

// Kapağın ortasındaki arma: Hogwarts esintili kalkan — dört bölme, ortada asa ve yıldız (yalnızca çizgi)
function CoverCrest() {
  return (
    <svg viewBox="0 0 64 76" className="lb-cover__crest">
      <path d="M32 3 59 12v20c0 19-11 32-27 41C16 64 5 51 5 32V12z" />
      <path d="M32 8.5 54 16v16c0 15.5-9 26.5-22 34-13-7.5-22-18.5-22-34V16z" />
      <path d="M32 9v57M10 34h44" />
      <path d="M20 22l1.4 3.6 3.8.3-2.9 2.4.9 3.7-3.2-2-3.2 2 .9-3.7-2.9-2.4 3.8-.3z" />
      <path d="M44 20a5 5 0 1 0 4 8 6 6 0 1 1-4-8z" />
      <path d="M17 44c3 4 3 10 0 14M23 44c-3 4-3 10 0 14" />
      <path d="M41 42l9 14M48 42l-9 14" />
    </svg>
  )
}

// Bir büyünün kitaptaki kaydı (kart değil, sayfa metni)
function SpellEntry({ spell, number }) {
  const lightColor = getLightColor(spell.light) // "Blue" → "#5aa9f2", "None" → null
  const school = getSpellSchool(spell.category)
  const { words, pronunciation } = parseIncantation(spell.incantation)
  // Bazı büyülerin adı ile sözü aynı ("Alohomora Duo") → sözü ikinci kez yazmayalım
  const showWords = words && words.toLowerCase() !== spell.name.toLowerCase()

  return (
    <li className="lb-spell" data-school={school}>
      <article style={{ '--spell': lightColor ?? GOLD }}>
        <header className="lb-spell__head">
          <span className="lb-spell__no">Nº {String(number).padStart(3, '0')}</span>
          <div className="flex items-center gap-2">
            {spell.category && <span className="lb-spell__category">{spell.category}</span>}
            <FavoriteButton type="spell" item={spell} className="lb-spell__fav" />
          </div>
        </header>

        {/* okulun simgesi kenar boşluğunda, başlık metnin içinde */}
        <SpellSigil school={school} className="lb-spell__sigil" />
        <h3 className="lb-spell__name" title={spell.name}>
          {spell.name}
        </h3>
        {showWords && <p className="lb-spell__words">“{words}”</p>}
        {pronunciation && <p className="lb-spell__pron">{pronunciation}</p>}
        {!spell.incantation && <p className="lb-spell__pron italic">No incantation recorded</p>}
        {/* açıklama en çok 2 satır; tamamı title ile görünür */}
        {spell.effect && (
          <p className="lb-spell__effect" title={spell.effect}>
            {spell.effect}
          </p>
        )}

        {(spell.hand || spell.light) && (
          <footer className="lb-spell__foot">
            {spell.hand && (
              <span className="lb-spell__wand" title={spell.hand}>
                <span className="lb-spell__label">Wand</span> {spell.hand}
              </span>
            )}
            {spell.light && (
              <span className="lb-spell__light inline-flex items-center gap-1.5">
                {lightColor ? <span className="spell-orb" aria-hidden="true" /> : <span className="lb-spell__no-light" aria-hidden="true" />}
                <span className="lb-spell__label">Light</span> {spell.light}
              </span>
            )}
          </footer>
        )}
      </article>
    </li>
  )
}

export default SpellBook
