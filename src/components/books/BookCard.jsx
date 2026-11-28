import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ROMAN_NUMERALS, getYear, splitTitle } from '../../data/books'
import BookCover from './BookCover'
import FavoriteButton from '../ui/FavoriteButton'

// Raftaki tek bir kitap. Tıklanınca /books/:slug detay sayfasına gider.
// props: book (API'den gelen kitap), number (serideki sırası: 1–7; verilmezse gösterilmez),
//        index (animasyon sırası)
function BookCard({ book, number, index }) {
  const { series, main } = splitTitle(book.title)
  const year = getYear(book.release_date)

  return (
    <motion.li
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      <Link to={`/books/${book.slug ?? book.id}`} className="block h-full">
        {/* ---------- Raf: kitap + ahşap tahta ---------- */}
        <div className="relative px-5 pt-8 sm:px-7">
          {/* hover'da kitabın arkasında yanan sıcak mum ışığı (yalnızca opacity) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 bottom-3 top-0 bg-[radial-gradient(ellipse_at_50%_75%,rgb(232_207_143_/_0.22),transparent_70%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          />

          {/* kitap: hover'da raftan hafifçe çekilir (yukarı kalkar ve eğilir) */}
          <div className="relative mx-auto max-w-[11rem] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-3 group-hover:-rotate-2">
            {/* sayfa kenarları: kapağın sağında krem renkli ince çizgiler */}
            <div
              aria-hidden="true"
              className="absolute -right-1.5 bottom-1 top-1 w-2 rounded-r-sm bg-[repeating-linear-gradient(180deg,#e9dfc7_0_2px,#c4b593_2px_3px)]"
            />
            <BookCover book={book} className="shadow-(--book-shadow)" />
          </div>

          {/* ahşap raf tahtası — kart kenarına kadar uzanır, yan yana kartlarda tek raf gibi görünür */}
          <div
            aria-hidden="true"
            className="relative -mx-5 h-3 bg-linear-to-b from-[#5a3d27] to-[#2e1f14] shadow-(--shelf-shadow) sm:-mx-7"
          />
        </div>

        {/* ---------- Etiket ---------- */}
        <div className="px-3 pt-6 text-center sm:px-5">
          {number && (
            <p className="font-display text-[0.6rem] uppercase tracking-[0.35em] text-gold/60">
              Book {ROMAN_NUMERALS[number - 1] ?? number}
            </p>
          )}
          {series && <p className="mt-2 text-xs italic text-mist">{series}</p>}
          <h3 className="mt-0.5 font-display text-base leading-snug text-parchment transition-colors duration-300 group-hover:text-gold-light sm:text-lg">
            {main}
          </h3>

          {/* yalnızca API'de olan bilgiler */}
          {(year || book.pages) && (
            <p className="mt-2 text-xs text-mist">
              {year}
              {year && book.pages && <span className="mx-2 text-gold/40" aria-hidden="true">✦</span>}
              {book.pages && `${book.pages} pages`}
            </p>
          )}

          {book.summary && (
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-parchment/70">{book.summary}</p>
          )}
        </div>
      </Link>

      {/* Favori butonu Link'in dışında → tıklamak kitabı açmaz */}
      <FavoriteButton type="book" item={book} className="absolute right-2 top-2 sm:right-4" />
    </motion.li>
  )
}

export default BookCard
