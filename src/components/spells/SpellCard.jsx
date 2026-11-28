import { motion } from 'framer-motion'
import { getLightColor, parseIncantation } from '../../data/spells'
import FavoriteButton from '../ui/FavoriteButton'

const GOLD = '#c9a45c' // ışık rengi yoksa Hogwarts altını

// Büyü kitabından koparılmış bir sayfa gibi tasarlanan kart.
// props: spell (API'den gelen büyü), number (arşiv numarası; verilmezse gösterilmez),
//        index (giriş animasyonu sırası), children (kartın altına eklenecek içerik, örn. Favorites'te bağlantı)
function SpellCard({ spell, number, index, children }) {
  const lightColor = getLightColor(spell.light) // "Blue" → "#5aa9f2", "None" → null
  const accent = lightColor ?? GOLD
  const { words, pronunciation } = parseIncantation(spell.incantation)

  // Bazı büyülerin adı ile sözü aynı ("Alohomora Duo") → sözü ikinci kez yazmayalım
  const showWords = words && words.toLowerCase() !== spell.name.toLowerCase()

  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index, 12) * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      {/* --spell CSS değişkeni: kartın tüm ışık efektleri bu renkten üretilir (index.css → .spell-card) */}
      <article style={{ '--spell': accent }} className="spell-card relative flex h-full flex-col rounded-2xl p-6 sm:p-7">
        {/* el yazması sayfa köşeleri */}
        <span aria-hidden="true" className="absolute left-3 top-3 h-4 w-4 border-l border-t border-gold/30" />
        <span aria-hidden="true" className="absolute right-3 top-3 h-4 w-4 border-r border-t border-gold/30" />
        <span aria-hidden="true" className="absolute bottom-3 left-3 h-4 w-4 border-b border-l border-gold/30" />
        <span aria-hidden="true" className="absolute bottom-3 right-3 h-4 w-4 border-b border-r border-gold/30" />

        {/* üst satır: arşiv numarası + kategori */}
        <header className="flex items-center justify-between gap-3">
          {number ? (
            <span className="font-display text-[0.6rem] tracking-[0.3em] text-gold/55">Nº {String(number).padStart(3, '0')}</span>
          ) : (
            <span aria-hidden="true" />
          )}
          <div className="flex items-center gap-2">
            {spell.category && (
              <span className="rounded-full border border-gold/25 bg-ink/40 px-3 py-1 text-right font-display text-[0.55rem] uppercase tracking-[0.2em] text-gold-light/90">
                {spell.category}
              </span>
            )}
            <FavoriteButton type="spell" item={spell} />
          </div>
        </header>

        {/* merkez: büyünün adı ve sözü */}
        <div className="mt-6 flex-1 text-center">
          <h3 className="font-display text-xl leading-snug text-gilded sm:text-2xl">{spell.name}</h3>

          {showWords && (
            <p
              className="mt-3 text-2xl italic leading-snug"
              // söz, büyünün ışık rengine boyanır (ana metin rengiyle karışık → her iki temada okunaklı kalır)
              style={{ color: `color-mix(in srgb, ${accent} var(--incantation-tint), var(--color-parchment))` }}
            >
              “{words}”
            </p>
          )}
          {pronunciation && <p className="mt-1.5 text-sm tracking-wide text-mist">{pronunciation}</p>}
          {!spell.incantation && <p className="mt-3 text-sm italic text-mist/70">No incantation recorded</p>}

          {/* küçük ayraç — ışık renginde yıldız */}
          <div className="my-5 flex items-center justify-center gap-3" aria-hidden="true">
            <span className="h-px w-10 bg-linear-to-r from-transparent to-gold/40" />
            <span className="spell-star text-[0.55rem]" style={{ color: accent }}>✦</span>
            <span className="h-px w-10 bg-linear-to-l from-transparent to-gold/40" />
          </div>

          {spell.effect && <p className="line-clamp-4 leading-relaxed text-parchment/80">{spell.effect}</p>}
        </div>

        {/* alt satır: büyünün ışığı (API'de varsa) */}
        {spell.light && (
          <footer className="mt-6 flex items-center justify-center gap-2.5 border-t border-gold/10 pt-4 text-sm">
            {lightColor ? (
              <span className="spell-orb" aria-hidden="true" />
            ) : (
              <span className="h-2.5 w-2.5 rounded-full border border-mist/50" aria-hidden="true" />
            )}
            <span className="font-display text-[0.6rem] uppercase tracking-[0.25em] text-gold/70">Light</span>
            <span className="text-parchment/90">{spell.light}</span>
          </footer>
        )}

        {children}

        {/* hover'da üst kenardan geçen ışık izi */}
        <span
          aria-hidden="true"
          className="absolute inset-x-6 top-0 h-px origin-center scale-x-0 transition-transform duration-700 group-hover:scale-x-100"
          style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
        />
      </article>
    </motion.li>
  )
}

export default SpellCard
