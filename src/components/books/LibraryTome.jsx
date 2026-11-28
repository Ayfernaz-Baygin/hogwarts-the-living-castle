import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { BOOK_COLORS, ROMAN_NUMERALS, formatReleaseDate, getYear, splitTitle } from '../../data/books'
import BookCover from './BookCover'
import FavoriteButton from '../ui/FavoriteButton'

// =========================================================
// LibraryTome — raftan çıkan 3D kitap (The Enchanted Library)
//
// mode 'out'  → kitap raftaki yerinden öne gelir, havaya yükselir ve dönerek ön kapağını gösterir
//               (Web Animations API: raftaki sırtın ekrandaki yerinden ekranın ortasına; yalnızca transform).
// mode 'open' → kapağa tıklanınca kapak 3D olarak açılır; iki sayfalık parşömen kitap (OpenBook).
// leaving     → kitap kapanır ve raftaki yerine geri uçar; bitince onLeft() (BooksPage → /books).
//
// props: book (API kaydı), number (serideki sırası 1–7 ya da null), chapters (useFetch sonucu),
//        mode, leaving, onOpen, onCloseBook, onReturn, onLeft
// =========================================================

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const CHAPTERS_PER_PAGE = 13 // içindekiler sayfası başına bölüm (sayfalar ferah kalsın)

// Raftaki sırtın ekrandaki yerinden ortadaki kitaba: her karede aynı dönüşüm listesi → düzgün geçiş
function flightFrames(from, to, depth) {
  const dx = from.left + from.width / 2 - (to.left + to.width / 2)
  const dy = from.top + from.height / 2 - (to.top + to.height / 2)
  const s = from.height / to.height
  const frame = (x, y, z, scale, turn) =>
    `translate3d(${x}px, ${y}px, ${z}px) scale3d(${scale}, ${scale}, ${scale}) rotateY(${turn}deg)`
  return [
    // raftaki sırt (kitap 90° dönük → yalnızca sırtı görünür)
    { transform: frame(dx, dy, 0, s, 90), offset: 0 },
    // raftan öne çekilir
    { transform: frame(dx * 0.92, dy * 0.92, depth * 3, s * 1.25, 84), offset: 0.28 },
    // havaya yükselir ve kullanıcıya döner
    { transform: frame(0, -22, 40, 1.04, -10), offset: 0.75 },
    { transform: frame(0, 0, 0, 1, 0), offset: 1 },
  ]
}

function LibraryTome({ book, number, chapters, mode, leaving, onOpen, onCloseBook, onReturn, onLeft }) {
  const { series, main } = splitTitle(book.title)
  const roman = number ? ROMAN_NUMERALS[number - 1] : null
  const year = getYear(book.release_date)
  // kitabın kalınlığı sayfa sayısından (223 sayfa ≈ 31 px, 766 sayfa ≈ 58 px)
  const depth = Math.round(20 + (book.pages ?? 300) / 20)

  const flightRef = useRef(null)
  // kapağın ekrandaki yeri: kitap açılırken buradan başlar, kapanırken buraya döner
  const [openFrom, setOpenFrom] = useState(null)
  const handleOpen = () => {
    setOpenFrom(coverRef.current?.getBoundingClientRect() ?? null)
    onOpen()
  }
  const coverRef = useRef(null)
  const spine = () => document.querySelector(`[data-spine="${book.slug}"]`)

  // 1) raftan çıkış (sayfa ilk kez bu kitapla açıldığında / kitap değişince)
  useLayoutEffect(() => {
    const flight = flightRef.current
    const shelfSpine = spine()
    coverRef.current?.focus({ preventScroll: true })
    if (!flight || !shelfSpine || reducedMotion()) return undefined
    const animation = flight.animate(flightFrames(shelfSpine.getBoundingClientRect(), flight.getBoundingClientRect(), depth), {
      duration: 1300,
      easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)',
    })
    return () => animation.cancel()
    // kitap değişince yeniden (slug); diğer değerler bu anda okunur
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.slug])

  // 2) rafa dönüş: kapalı kitap sırtı öne dönerek raftaki yerine uçar
  const onLeftEvent = useEffectEvent(() => onLeft())
  useEffect(() => {
    if (!leaving) return undefined
    const flight = flightRef.current
    const shelfSpine = spine()
    if (!flight || !shelfSpine || reducedMotion()) {
      onLeftEvent()
      return undefined
    }
    const frames = flightFrames(shelfSpine.getBoundingClientRect(), flight.getBoundingClientRect(), depth).reverse()
    frames.forEach((frame, i) => (frame.offset = i === 0 ? 0 : i === frames.length - 1 ? 1 : 1 - frame.offset))
    const animation = flight.animate(frames, { duration: 950, easing: 'cubic-bezier(0.5, 0, 0.6, 1)', fill: 'forwards' })
    animation.finished.then(() => onLeftEvent()).catch(() => {})
    return () => animation.cancel()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving])

  // 3) Esc: kapalı kitabı rafa geri koyar (açık kitapta Esc'yi OpenBook karşılar → önce kapanır)
  const onKey = useEffectEvent((event) => {
    if (event.key !== 'Escape' || leaving || mode === 'open') return
    onReturn()
  })
  useEffect(() => {
    const listener = (event) => onKey(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  return (
    <section className="lib-stage" data-mode={mode} data-leaving={leaving || undefined} aria-label={book.title}>
      {mode === 'open' ? (
        <OpenBook key={book.slug} book={book} roman={roman} chapters={chapters} fromRect={openFrom} onClose={onCloseBook} />
      ) : (
        <div className="lib-stage__out">
          {/* uçan kitap: 3D kutu (ön kapak, sırt, sayfa kenarı, arka kapak) */}
          <div ref={flightRef} className="lib-flight" style={{ '--depth': `${depth}px`, '--c': number ? BOOK_COLORS[(number - 1) % BOOK_COLORS.length] : '#4a2a1c' }}>
            <div className="lib-tome">
              <button
                ref={coverRef}
                type="button"
                className="lib-tome__face lib-tome__front"
                onClick={handleOpen}
                disabled={leaving}
                aria-label={`Open ${book.title}`}
              >
                <BookCover book={book} loading="eager" />
              </button>
              <span className="lib-tome__face lib-tome__spine" aria-hidden="true">
                <span className="lib-spine__band" />
                <span className="lib-spine__title">{main}</span>
                {roman && <span className="lib-spine__no">{roman}</span>}
              </span>
              <span className="lib-tome__face lib-tome__edge" aria-hidden="true" />
              <span className="lib-tome__face lib-tome__top" aria-hidden="true" />
              <span className="lib-tome__face lib-tome__back" aria-hidden="true" />
            </div>
          </div>

          {/* kapağın altında: kitabın adı ve kontroller */}
          <div className="lib-caption">
            {roman && <p className="lib-caption__no">Book {roman}</p>}
            {series && <p className="lib-caption__series">{series}</p>}
            <h2 className="lib-caption__title text-gilded">{main}</h2>
            {(book.author || year) && (
              <p className="lib-caption__meta">
                {book.author}
                {book.author && year && <span aria-hidden="true"> ✦ </span>}
                {year}
              </p>
            )}
            <div className="lib-caption__actions">
              <button type="button" className="lib-button lib-button--gold" onClick={handleOpen} disabled={leaving}>
                Open the book
              </button>
              <FavoriteButton type="book" item={book} withLabel />
              <button type="button" className="lib-button" onClick={onReturn} disabled={leaving}>
                Return to the shelf
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

// =========================================================
// OpenBook — açılmış kitap: iki sayfa (dar ekranda tek sayfa), sayfa çevirme yaprağı
// =========================================================
// kapalı kapağın yerinden (from) açık kitabın sağ sayfasına (to): kaydırma + ölçek
function openFrames(from, to) {
  const dx = from.left + from.width / 2 - (to.left + to.width / 2)
  const dy = from.top + from.height / 2 - (to.top + to.height / 2)
  const s = from.height / to.height
  return [{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: 'translate(0px, 0px) scale(1)' }]
}

function OpenBook({ book, roman, chapters, fromRect, onClose }) {
  // geniş ekranda iki sayfa, dar ekranda tek sayfa
  const [twoPages, setTwoPages] = useState(() => window.matchMedia('(min-width: 768px)').matches)
  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)')
    const update = (event) => setTwoPages(event.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  // açılış: kapak döner (bir kez); kapanış: kapak geri döner, sonra onClose
  const [opening, setOpening] = useState(() => !reducedMotion())
  const [closing, setClosing] = useState(false)
  const bookRef = useRef(null)
  // kapak sayfası: iki sayfada sağ sayfa, tek sayfada sayfanın kendisi
  const coverTarget = () => bookRef.current.querySelector('.lib-page--right, .lib-page--single').getBoundingClientRect()

  // kitabı kapağın eski yerinden ortaya (açılış) ya da geri (kapanış) taşıyan animasyon
  const moveBook = useEffectEvent((back) => {
    const frames = openFrames(fromRect ?? coverTarget(), coverTarget())
    return bookRef.current.animate(back ? frames.reverse() : frames, {
      duration: back ? 900 : 1250,
      easing: back ? 'cubic-bezier(0.5, 0, 0.55, 1)' : 'cubic-bezier(0.45, 0.05, 0.3, 1)',
      fill: back ? 'forwards' : 'none',
    })
  })
  const onClosed = useEffectEvent(() => onClose())

  // açılış: kitap kapağın durduğu yerden gelir, aynı anda kapak sırtın üzerinde döner (CSS)
  useLayoutEffect(() => {
    if (!opening) return undefined
    const animation = moveBook(false)
    animation.finished.then(() => setOpening(false)).catch(() => {})
    return () => animation.cancel()
  }, [opening])

  // kapanış: kapak geri döner, kitap kapağın eski yerine çekilir → sonra rafa uçar (onClose)
  useEffect(() => {
    if (!closing) return undefined
    const animation = moveBook(true)
    animation.finished.then(() => onClosed()).catch(() => {})
    return () => animation.cancel()
  }, [closing])

  // onJump: içindekilerden bölüm özetine (goTo aşağıda tanımlı; tıklama anında çağrılır)
  const pages = buildPages({ book, roman, chapters, onJump: (index) => goTo(index) })
  const perView = twoPages ? 2 : 1
  // first: görünen ilk sayfa (iki sayfada çift sayı: 0 = cilt içi + başlık sayfası)
  const [first, setFirst] = useState(twoPages ? 0 : 1)
  const [turn, setTurn] = useState(null) // { dir: 'next' | 'prev', old }
  const start = twoPages ? first - (first % 2) : Math.max(1, first)
  const lastStart = twoPages ? pages.length - 2 : pages.length - 1

  const goTo = (target) => {
    if (turn || opening || closing) return
    const aligned = twoPages ? target - (target % 2) : Math.max(1, target)
    const next = Math.min(Math.max(aligned, twoPages ? 0 : 1), lastStart)
    if (next === start) return
    if (!reducedMotion()) setTurn({ dir: next > start ? 'next' : 'prev', old: start })
    setFirst(next)
  }
  const canPrev = start > (twoPages ? 0 : 1)
  const canNext = start < lastStart

  // sayfanın boş bir yerine tıklayınca çevir: sağ sayfa → sonraki, sol sayfa → önceki.
  // Bağlantı / buton gibi öğelere tıklama ya da metin seçme sayfayı çevirmez; hızlı tıklamalarda goTo'nun korumaları geçerli.
  const turnByClick = (event, direction) => {
    if (event.target.closest('a, button, input, textarea, select, summary, label')) return
    if (window.getSelection()?.toString()) return
    goTo(direction === 'next' ? start + perView : start - perView)
  }
  // tek sayfa (dar ekran): sayfanın sağ yarısı ileri, sol yarısı geri
  const turnSingleByClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    turnByClick(event, event.clientX > rect.left + rect.width / 2 ? 'next' : 'prev')
  }

  const close = () => {
    if (closing) return
    if (reducedMotion()) onClose()
    else setClosing(true)
  }

  // ← → ile sayfa çevir (bir alana yazı yazılırken değil), Esc ile kapat ve rafa dön
  const onKey = useEffectEvent((event) => {
    if (event.target.closest?.('input, textarea')) return
    if (event.key === 'Escape') close()
    if (event.key === 'ArrowRight') goTo(start + perView)
    if (event.key === 'ArrowLeft') goTo(start - perView)
  })
  useEffect(() => {
    const listener = (event) => onKey(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  // sayfaların içeriği: çevrilirken eski sayfalar yaprağın altında kalır
  const page = (i) => pages[i] ?? <BlankPage />
  const leftIndex = turn?.dir === 'next' ? turn.old : start
  const rightIndex = turn?.dir === 'prev' ? turn.old + 1 : start + 1
  const singleIndex = turn?.dir === 'prev' ? turn.old : start

  const folio = (i) => (i > 0 ? <span className="lib-folio">{i}</span> : null)
  const label = twoPages
    ? start === 0
      ? `Page 1 of ${pages.length - 1}`
      : `Pages ${start}–${start + 1} of ${pages.length - 1}`
    : `Page ${start} of ${pages.length - 1}`

  return (
    <div className="lib-open" data-pages={perView}>
      <div ref={bookRef} className="lib-open__book" data-opening={opening || undefined} data-closing={closing || undefined}>
        {twoPages ? (
          <>
            <div className="lib-page lib-page--left" data-turn={canPrev ? 'prev' : undefined} onClick={(event) => turnByClick(event, 'prev')}>
              {page(leftIndex)}
              {folio(leftIndex)}
            </div>
            <div className="lib-page lib-page--right" data-turn={canNext ? 'next' : undefined} onClick={(event) => turnByClick(event, 'next')}>
              {page(rightIndex)}
              {folio(rightIndex)}
            </div>
          </>
        ) : (
          <div className="lib-page lib-page--single" data-turn={canPrev || canNext ? 'both' : undefined} onClick={turnSingleByClick}>
            {page(singleIndex)}
            {folio(singleIndex)}
          </div>
        )}

        {/* sayfa çevirme yaprağı: ön yüz = giden sayfa, arka yüz = gelen sayfa */}
        {turn && (
          <div
            key={`${turn.dir}-${turn.old}-${start}`}
            className={`lib-leaf lib-leaf--${twoPages ? (turn.dir === 'next' ? 'right' : 'left') : turn.dir === 'next' ? 'single' : 'single-return'}`}
            onAnimationEnd={() => setTurn(null)}
            aria-hidden="true"
          >
            <div className="lib-page lib-leaf__face lib-leaf__front">
              {twoPages ? page(turn.dir === 'next' ? turn.old + 1 : turn.old) : page(turn.dir === 'next' ? turn.old : start)}
            </div>
            <div className="lib-page lib-leaf__face lib-leaf__back">{twoPages ? page(turn.dir === 'next' ? start : start + 1) : <BlankPage />}</div>
          </div>
        )}

        {/* açılış / kapanış: ön kapak sırt üzerinde döner (arka yüzü cilt içi) */}
        {(opening || closing) && (
          <div className="lib-open__cover" aria-hidden="true">
            <div className="lib-open__cover-front">
              <BookCover book={book} loading="eager" />
            </div>
            <div className="lib-open__cover-back lib-page lib-page--endpaper" />
          </div>
        )}
      </div>

      {/* kitabın altında: sayfa kontrolleri, favori ve rafa dönüş */}
      <div className="lib-open__controls">
        <button type="button" className="lib-step" onClick={() => goTo(start - perView)} disabled={!canPrev || Boolean(turn)} aria-label="Previous page">
          ‹
        </button>
        <span className="lib-open__label" aria-live="polite">
          {label}
        </span>
        <button type="button" className="lib-step" onClick={() => goTo(start + perView)} disabled={!canNext || Boolean(turn)} aria-label="Next page">
          ›
        </button>
        <FavoriteButton type="book" item={book} className="lib-open__favorite" />
        <button type="button" className="lib-button" onClick={close} disabled={closing}>
          Close &amp; return to shelf
        </button>
      </div>
    </div>
  )
}

// ---------- Sayfalar: yalnızca API'deki gerçek bilgiler; her sayfa ferah ----------
// 0: cilt içi (süs) · başlık · künye + ithaf · özet · içindekiler · (varsa) bölüm özetleri · son sayfa
function buildPages({ book, roman, chapters, onJump }) {
  const { series, main } = splitTitle(book.title)
  const chapterList = chapters.status === 'success' ? chapters.data : []
  const withSummary = chapterList.filter((chapter) => chapter.summary)

  const records = [
    ['Author', book.author],
    ['Released', formatReleaseDate(book.release_date)],
    ['Pages', book.pages],
    ['Chapters', chapters.status === 'success' && chapterList.length > 0 ? chapterList.length : null],
  ].filter(([, value]) => value)

  const pages = [
    <Endpaper key="endpaper" />,
    <div key="title" className="lib-sheet lib-sheet--title">
      {roman && <p className="lib-kicker">Book {roman}</p>}
      {series && <p className="lib-sheet__series">{series}</p>}
      <h3 className="lib-sheet__title">{main}</h3>
      <Flourish />
      {book.author && <p className="lib-sheet__author">by {book.author}</p>}
      <div className="lib-sheet__favorite">
        <FavoriteButton type="book" item={book} withLabel />
      </div>
    </div>,
    <div key="records" className="lib-sheet">
      <p className="lib-kicker">From the Library Records</p>
      <dl className="lib-records">
        {records.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {book.dedication && (
        <figure className="lib-dedication">
          <figcaption className="lib-kicker">Dedication</figcaption>
          <blockquote>“{book.dedication}”</blockquote>
        </figure>
      )}
    </div>,
    <div key="story" className="lib-sheet">
      <p className="lib-kicker">The Story</p>
      {book.summary ? <p className="lib-story">{book.summary}</p> : <p className="lib-note">No summary is recorded for this volume.</p>}
    </div>,
  ]

  // İçindekiler: bölümler sayfalara bölünür (yükleniyor / hata / boş durumları da bir sayfada).
  // Özeti olan bölümlerin her biri içindekilerden sonra kendi sayfasında; başlığa tıklayınca oraya gidilir.
  if (chapters.status === 'success' && chapterList.length > 0) {
    const chunks = []
    for (let i = 0; i < chapterList.length; i += CHAPTERS_PER_PAGE) chunks.push(chapterList.slice(i, i + CHAPTERS_PER_PAGE))
    const summaryStart = pages.length + chunks.length
    chunks.forEach((chunk, chunkIndex) => {
      pages.push(
        <div key={`contents-${chunkIndex}`} className="lib-sheet">
          <p className="lib-kicker">Contents{chunks.length > 1 ? ` · ${chunkIndex + 1} of ${chunks.length}` : ''}</p>
          {chunkIndex === 0 && withSummary.length === 0 && (
            <p className="lib-note">The archive records chapter titles only for this volume — no chapter summaries are available.</p>
          )}
          <ol className="lib-contents">
            {chunk.map((chapter) => {
              const number = String(chapter.order).padStart(2, '0')
              const summaryIndex = withSummary.indexOf(chapter)
              return (
                <li key={chapter.id}>
                  <span className="lib-contents__no">{number}</span>
                  {summaryIndex >= 0 ? (
                    <button type="button" className="lib-contents__link" onClick={() => onJump(summaryStart + summaryIndex)}>
                      {chapter.title}
                    </button>
                  ) : (
                    <span>{chapter.title}</span>
                  )}
                </li>
              )
            })}
          </ol>
        </div>,
      )
    })
    withSummary.forEach((chapter) => {
      pages.push(
        <div key={`chapter-${chapter.id}`} className="lib-sheet">
          <p className="lib-kicker">Chapter {chapter.order}</p>
          <h4 className="lib-sheet__chapter">{chapter.title}</h4>
          <p className="lib-story lib-story--chapter">{chapter.summary}</p>
        </div>,
      )
    })
  } else {
    pages.push(
      <div key="contents" className="lib-sheet">
        <p className="lib-kicker">Contents</p>
        {chapters.status === 'loading' && (
          <p role="status" className="lib-note">
            Loading chapters…
          </p>
        )}
        {(chapters.status === 'error' || chapters.status === 'not-found') && (
          <div className="lib-note">
            <p>{chapters.error}</p>
            <button type="button" className="lib-button lib-button--ink" onClick={chapters.retry}>
              Try Again
            </button>
          </div>
        )}
        {chapters.status === 'success' && <p className="lib-note">No chapters are recorded for this volume.</p>}
      </div>,
    )
  }

  pages.push(
    <div key="finis" className="lib-sheet lib-sheet--finis">
      <Flourish />
      <p className="lib-finis">Finis</p>
      {book.wiki && (
        <a href={book.wiki} target="_blank" rel="noreferrer" className="lib-wiki">
          Read the full entry on the Harry Potter Wiki ↗
        </a>
      )}
    </div>,
  )

  // iki sayfalık görünümde son yaprak çift olsun
  if (pages.length % 2 === 1) pages.push(<BlankPage key="blank" />)
  return pages
}

// cilt içi: mermer desenli kâğıt + kütüphane etiketi (yalnızca süs)
function Endpaper() {
  return (
    <div className="lib-sheet lib-sheet--endpaper" aria-hidden="true">
      <div className="lib-bookplate">
        <span>✦</span>
        <p>Ex Libris</p>
        <p className="lib-bookplate__name">Hogwarts Library</p>
      </div>
    </div>
  )
}

function BlankPage() {
  return <div className="lib-sheet" aria-hidden="true" />
}

// küçük altın süs çizgisi
function Flourish() {
  return (
    <svg viewBox="0 0 160 14" className="lib-flourish" aria-hidden="true">
      <path d="M2 7 H64 M96 7 H158" />
      <path d="M80 1 L86 7 L80 13 L74 7 Z" />
      <circle cx="68" cy="7" r="1.6" />
      <circle cx="92" cy="7" r="1.6" />
    </svg>
  )
}

export default LibraryTome
