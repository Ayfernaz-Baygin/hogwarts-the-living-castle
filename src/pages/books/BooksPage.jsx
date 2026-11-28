import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { endpoints } from '../../api/client'
import useFetch from '../../hooks/useFetch'
import { sortByRelease } from '../../data/books'
import PageTransition from '../../components/layout/PageTransition'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import LibraryShelves from '../../components/books/LibraryShelves'
import LibraryTome from '../../components/books/LibraryTome'

// Giriş animasyonu (~3.6 sn): kütüphane karanlıkta açılır, pencereden altın ışık süzülür,
// raflar ve mum ışıkları sırayla belirir, toz zerreleri dolaşır, başlık ve 7 gerçek kitabın altın yazıları görünür.
// Yalnızca kütüphane ilk kurulduğunda oynar (başka sayfadan gelince ya da /books yenilenince);
// kitap açıp rafa dönünce, sayfa çevirince tekrar oynamaz. "Hareketi azalt" açıksa hiç oynamaz.
const ENTRANCE_MS = 3800
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
// süzülen büyülü toz: konum (%), yön (px), gecikme (sn) — sabit değerler (her açılışta aynı)
const DUST = Array.from({ length: 18 }, (_, i) => ({
  x: 8 + ((i * 47) % 84),
  y: 24 + ((i * 31) % 56),
  dx: (i % 2 ? 1 : -1) * (14 + ((i * 13) % 40)),
  dy: -(18 + ((i * 17) % 46)),
  d: 0.5 + ((i * 0.37) % 1.8),
  star: i % 3 === 0,
}))

// =========================================================
// Books — The Enchanted Library
// /books        → kütüphane: raflarda yüzlerce kitap, aralarında 7 gerçek Harry Potter kitabı
// /books/:slug  → aynı kütüphane (karartılmış) + raftan çıkmış kitap. Kapağa tıklanınca kitap açılır.
// İki route da bu bileşeni kullanır (App.jsx) → kütüphane yeniden kurulmaz, kitap raftan "uçarak" gelir.
// =========================================================
function BooksPage() {
  const { slug } = useParams()
  const navigate = useNavigate()

  // 1) 7 kitap (raflar için) — tek istek
  const list = useFetch(endpoints.books())
  const books = list.status === 'success' ? sortByRelease(list.data) : []

  // 2) Seçili kitap: kendisi + bölümleri (eski detay sayfasıyla aynı iki istek; slug yoksa istek yok)
  const detail = useFetch(slug ? endpoints.book(slug) : null)
  const chapters = useFetch(slug ? endpoints.bookChapters(slug) : null)

  const listIndex = books.findIndex((book) => book.slug === slug)
  // kapak ve sayfalar için önce listedeki kayıt (anında), detay isteği gelince onun verisi
  // (detail.data?.slug === slug: kitap değiştiği ilk anda eski kitabın verisi gösterilmesin)
  const detailBook = slug && detail.status === 'success' && detail.data?.slug === slug ? detail.data : null
  const book = detailBook ?? (listIndex >= 0 ? books[listIndex] : null)
  const number = listIndex >= 0 ? listIndex + 1 : null

  // 3) Kitabın durumu: 'out' (kapağı görünür) | 'open' (açık) — kitap değişince 'out' ile başlar
  const [view, setView] = useState({ slug, mode: 'out', leaving: false })
  const current = view.slug === slug ? view : { slug, mode: 'out', leaving: false }

  const openBook = () => setView({ slug, mode: 'open', leaving: false })
  // kapatma: açık kitap kapanır → kapalı kitap rafa uçar → /books
  const returnToShelf = () => setView({ slug, mode: 'out', leaving: true })
  // rafa dönünce klavye odağı o kitaba geri gelir (kitap rafta yeniden göründükten sonra → effect)
  const returnFocus = useRef(null)
  const leftShelf = () => {
    returnFocus.current = slug
    navigate('/books')
  }
  useEffect(() => {
    if (slug || !returnFocus.current) return
    document.querySelector(`[data-spine="${returnFocus.current}"]`)?.focus({ preventScroll: true })
    returnFocus.current = null
  }, [slug])

  // Giriş: bileşen ilk kurulduğunda bir kez (kitap seçiliyken — /books/:slug — oynamaz)
  const [entrance, setEntrance] = useState(() => (!slug && !reducedMotion() ? 'play' : 'none'))
  useEffect(() => {
    if (entrance !== 'play') return undefined
    const timer = setTimeout(() => setEntrance('none'), ENTRANCE_MS)
    return () => clearTimeout(timer)
  }, [entrance])
  // giriş sürerken bir kitap seçilirse giriş hemen ve kalıcı olarak biter (kitabın uçuşuyla karışmasın,
  // rafa dönünce yeniden başlamasın)
  if (slug && entrance === 'play') setEntrance('none')
  const playing = entrance === 'play' && !slug

  // 7 kapak görselini önceden indir: kitap raftan uçarken kapağı hazır olsun (yalnızca 7 küçük görsel)
  useEffect(() => {
    if (list.status !== 'success') return
    list.data.forEach((item) => {
      if (item.cover) new Image().src = item.cover
    })
  }, [list.status, list.data])

  // Sekme başlığında kitabın adı (eski detay sayfasındaki gibi)
  useEffect(() => {
    if (!book) return undefined
    const previousTitle = document.title
    document.title = `${book.title} · Hogwarts – The Living Castle`
    return () => {
      document.title = previousTitle
    }
  }, [book])

  // Seçili kitap için durum: bulunamadı / hata / yükleniyor
  let stageMessage = null
  if (slug && !book) {
    if (detail.status === 'not-found') {
      stageMessage = (
        <EmptyState
          title="Volume Not Found"
          message="No book by this name rests on the library shelves."
          actionLabel="Return to the Library"
          onAction={() => navigate('/books')}
        />
      )
    } else if (detail.status === 'error') {
      stageMessage = <ErrorState message={detail.error} onRetry={detail.retry} />
    } else {
      stageMessage = (
        <p role="status" className="lib-status">
          Opening the book…
        </p>
      )
    }
  }

  return (
    <PageTransition>
      <section className="lib" data-selected={slug ? 'true' : undefined} data-entrance={playing ? 'play' : 'none'}>
        {/* odanın arka planı; salon, mumlar ve ışık kitaplık sahnesinde (LibraryShelves) */}
        <div className="lib-room" aria-hidden="true" />

        {/* giriş: karanlık, pencereden süzülen altın ışık, büyülü toz (yalnızca giriş sırasında; süs) */}
        {playing && (
          <div className="lib-entrance" aria-hidden="true">
            <span className="lib-entrance__veil" />
            {[0, 1, 2, 3, 4].map((b) => (
              <span key={b} className="lib-entrance__band" style={{ '--b': b }} />
            ))}
            <span className="lib-entrance__beams" />
            {DUST.map((mote, i) => (
              <i
                key={i}
                className={mote.star ? 'lib-entrance__star' : 'lib-entrance__mote'}
                style={{ left: `${mote.x}%`, top: `${mote.y}%`, '--dx': `${mote.dx}px`, '--dy': `${mote.dy}px`, animationDelay: `${mote.d}s` }}
              />
            ))}
          </div>
        )}

        <header className="lib-head">
          <p className="lib-eyebrow">The Library</p>
          <h1 className="lib-title text-gilded">The Enchanted Library</h1>
          <p className="lib-intro">
            Seven volumes rest among these candlelit shelves — the chronicle of the Boy Who Lived. Choose one and draw it from the shelf.
          </p>
          {list.status === 'success' && books.length > 0 && (
            <p className="lib-count">
              <span className="text-gold-light">{books.length}</span> volumes on the shelf
            </p>
          )}
        </header>

        <LibraryShelves books={books} outSlug={book ? slug : null} />

        {/* rafların durumu: yükleniyor / hata / boş */}
        {list.status === 'loading' && (
          <p role="status" className="lib-status lib-status--shelf">
            Dusting off the library shelves…
          </p>
        )}
        {(list.status === 'error' || list.status === 'not-found') && (
          <div className="lib-panel">
            <ErrorState message={list.error} onRetry={list.retry} />
          </div>
        )}
        {list.status === 'success' && books.length === 0 && (
          <div className="lib-panel">
            <EmptyState title="The Shelves Are Empty" message="No books were found in the library archives." />
          </div>
        )}

        {/* seçili kitap: kütüphane kararır, kitap raftan çıkar */}
        {slug && <span className="lib-dim" aria-hidden="true" />}
        {book && (
          <LibraryTome
            key={slug}
            book={book}
            number={number}
            chapters={chapters}
            mode={current.mode}
            leaving={current.leaving}
            onOpen={openBook}
            onCloseBook={returnToShelf}
            onReturn={returnToShelf}
            onLeft={leftShelf}
          />
        )}
        {stageMessage && <div className="lib-stage lib-stage--message">{stageMessage}</div>}
      </section>
    </PageTransition>
  )
}

export default BooksPage
