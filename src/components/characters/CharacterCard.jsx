import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { findHouse } from '../../data/houses'
import PortraitPlaceholder from './PortraitPlaceholder'
import FavoriteButton from '../ui/FavoriteButton'

// Tek bir karakter kartı — tıklanınca /characters/:slug detay sayfasına gider.
// props: character (API'den gelen düzleştirilmiş nesne), index (giriş animasyonu sırası)
function CharacterCard({ character, index }) {
  // Görsel adresi bozuk çıkarsa placeholder'a geçmek için
  const [imageFailed, setImageFailed] = useState(false)

  // Şu anki adres (örn. "/characters?house=Gryffindor&page=2").
  // Detay sayfasına "state" olarak gönderiyoruz → "Geri" butonu tam bu adrese döner.
  const location = useLocation()

  const house = findHouse(character.house)
  const showImage = character.image && !imageFailed

  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index, 12) * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      {/* slug API'de her karakterde var; yine de olmazsa id ile de çalışır */}
      <Link
        to={`/characters/${character.slug ?? character.id}`}
        state={{ from: location.pathname + location.search }}
        className="block h-full rounded-2xl"
      >
        {/* Hover efektleri CSS ile (transform + gölge) → çok kart olsa da akıcı */}
        <article className="panel relative h-full p-3 transition duration-500 group-hover:-translate-y-1.5 group-hover:border-gold/50 group-hover:shadow-[0_0_36px_-12px_rgb(201_164_92_/_0.5)]">
          {/* Kemerli portre çerçevesi (Büyük Salon pencereleri gibi) */}
          <div className="relative aspect-[3/4] overflow-hidden rounded-t-full border border-gold/25 bg-coal">
            {showImage ? (
              <img
                src={character.image}
                alt={character.name}
                loading="lazy"
                decoding="async"
                // Fandom, başka bir siteden istendiğini görünce (Referer) yalnızca 200 px'lik küçük
                // bir kopya gönderiyor → bulanık. no-referrer ile asıl boyuttaki fotoğraf gelir.
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <PortraitPlaceholder character={character} />
            )}
            {/* çerçevenin iç gölgesi ve alttaki karartma (renkler index.css → --portrait-inset / --portrait-fade) */}
            <div className="pointer-events-none absolute inset-0 rounded-t-full shadow-(--portrait-inset)" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-(--portrait-fade) to-transparent" />
          </div>

          <div className="px-1 pb-1 pt-4 text-center">
            <h3 className="line-clamp-2 font-display text-sm leading-snug text-parchment transition-colors duration-300 group-hover:text-gold-light sm:text-base">
              {character.name}
            </h3>

            {/* Ev ve tür — API'de boş olabilir, yalnızca varsa gösteriyoruz */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-mist">
              {character.house && (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full bg-linear-to-br ${house ? house.gradient : 'from-mist to-umber'}`}
                    aria-hidden="true"
                  />
                  {character.house}
                </span>
              )}
              {character.house && character.species && (
                <span className="text-gold/40" aria-hidden="true">✦</span>
              )}
              {character.species && <span className="line-clamp-1">{character.species}</span>}
              {!character.house && !character.species && <span className="italic">Origins unknown</span>}
            </div>
          </div>
        </article>
      </Link>

      {/* Favori butonu Link'in DIŞINDA → tıklamak sayfa değiştirmez (bir linkin içine buton konmaz).
          Kart hover'da yükselirken buton da onunla birlikte yükselir. */}
      <FavoriteButton
        type="character"
        item={character}
        className="absolute right-5 top-5 group-hover:-translate-y-1.5"
      />
    </motion.li>
  )
}

export default CharacterCard
