import { useState } from 'react'
import { splitTitle } from '../../data/books'

// Kitap kapağı: API'deki kapak görseli; yüklenemezse deri ciltli yedek kapak.
// Hem kitap kartında hem detay sayfasında kullanılır.
function BookCover({ book, className = '', loading = 'lazy' }) {
  const [imageFailed, setImageFailed] = useState(false)
  const { main } = splitTitle(book.title)

  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-l-sm rounded-r-md bg-walnut ${className}`}>
      {book.cover && !imageFailed ? (
        <img
          src={book.cover}
          alt={`Cover of ${book.title}`}
          loading={loading}
          decoding="async"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        // Yedek kapak: bordo deri + altın çerçeve + kitabın gerçek adı
        <div className="flex h-full w-full flex-col items-center justify-center bg-linear-to-br from-burgundy to-[#2e0c10] p-5 text-center">
          <div aria-hidden="true" className="absolute inset-2.5 rounded-sm border border-gold/40" />
          <span aria-hidden="true" className="text-xs text-gold/70">✦</span>
          <p className="mt-3 font-display text-sm leading-snug text-gilded">{main}</p>
        </div>
      )}

      {/* kitap sırtının gölgesi ve katlanma çizgisi → kapağa derinlik verir */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-linear-to-r from-black/50 via-black/10 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 w-px bg-white/10" />
    </div>
  )
}

export default BookCover
