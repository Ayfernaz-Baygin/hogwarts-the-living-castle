import { motion } from 'framer-motion'
import { getDifficultyColor, getPotionColor, splitIngredients } from '../../data/potions'
import PotionVial from './PotionVial'
import FavoriteButton from '../ui/FavoriteButton'

const DEFAULT_LIQUID = '#d9a441' // rengi bilinmeyen iksirler için kehribar
const INGREDIENT_LIMIT = 3        // kartta en fazla kaç malzeme gösterilsin

// Raftaki bir iksir şişesi gibi tasarlanan kart.
// props: potion (API'den gelen iksir), index (giriş animasyonu sırası),
//        children (kartın altına eklenecek içerik, örn. Favorites'te bağlantı)
function PotionCard({ potion, index, children }) {
  const liquid = getPotionColor(potion.characteristics) ?? DEFAULT_LIQUID
  const difficultyColor = getDifficultyColor(potion.difficulty)

  const ingredients = splitIngredients(potion.ingredients)
  const visibleIngredients = ingredients.slice(0, INGREDIENT_LIMIT)
  const hiddenCount = ingredients.length - visibleIngredients.length

  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index, 12) * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <article className="panel relative flex h-full flex-col overflow-hidden transition duration-500 group-hover:-translate-y-1.5 group-hover:border-gold/45">
        {/* ---------- Raf: şişe + arkasındaki ışık ---------- */}
        <div className="relative flex h-52 items-end justify-center overflow-hidden border-b border-gold/10 bg-[radial-gradient(ellipse_at_50%_115%,color-mix(in_srgb,var(--color-umber)_80%,transparent),transparent_70%)] pb-6">
          {/* sıvının renginde parıltı — hover'da güçlenir (yalnızca opacity değişir) */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/3 rounded-full opacity-30 blur-2xl transition-opacity duration-500 group-hover:opacity-65"
            style={{ background: liquid }}
          />

          <PotionVial
            color={liquid}
            className="relative h-40 w-auto origin-bottom transition-transform duration-700 group-hover:-rotate-3"
          />

          {/* raf çizgisi */}
          <span aria-hidden="true" className="absolute inset-x-8 bottom-5 h-px bg-linear-to-r from-transparent via-gold/40 to-transparent" />

          {/* favori butonu (sol üst; sağ üstte zorluk rozeti var) */}
          <FavoriteButton type="potion" item={potion} className="absolute left-4 top-4" />

          {/* zorluk rozeti (API'de varsa) */}
          {potion.difficulty && (
            <span className="absolute right-4 top-4 inline-flex max-w-[60%] items-center gap-1.5 rounded-full border border-gold/25 bg-ink/60 px-3 py-1 text-right font-display text-[0.55rem] uppercase tracking-[0.18em] text-parchment/85">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ background: difficultyColor ?? '#a89d8a' }}
              />
              {potion.difficulty}
            </span>
          )}
        </div>

        {/* ---------- Etiket: isim, görünüm, etki, malzemeler ---------- */}
        <div className="flex flex-1 flex-col p-6 text-center">
          <h3 className="font-display text-lg leading-snug text-gilded sm:text-xl">{potion.name}</h3>

          {/* characteristics: sıvının rengini aldığımız gerçek açıklama */}
          {potion.characteristics && (
            <p className="mt-1.5 line-clamp-1 text-sm italic text-mist" title={potion.characteristics}>
              {potion.characteristics}
            </p>
          )}

          {potion.effect ? (
            <p className="mt-4 line-clamp-2 leading-relaxed text-parchment/85">{potion.effect}</p>
          ) : (
            <p className="mt-4 text-sm italic text-mist/70">No effect recorded</p>
          )}

          {visibleIngredients.length > 0 && (
            <div className="mt-auto pt-6">
              <p className="font-display text-[0.55rem] uppercase tracking-[0.3em] text-gold/60">Ingredients</p>
              <ul className="mt-2.5 flex flex-wrap justify-center gap-1.5">
                {visibleIngredients.map((ingredient, i) => (
                  <li
                    key={`${i}-${ingredient}`}
                    className="max-w-full truncate rounded-full border border-gold/15 bg-ink/40 px-2.5 py-0.5 text-xs text-parchment/80"
                  >
                    {ingredient}
                  </li>
                ))}
                {hiddenCount > 0 && <li className="px-1 py-0.5 text-xs text-mist">+{hiddenCount} more</li>}
              </ul>
            </div>
          )}

          {children}
        </div>
      </article>
    </motion.li>
  )
}

export default PotionCard
