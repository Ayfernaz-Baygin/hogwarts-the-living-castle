import { motion } from 'framer-motion'
import useFavorites from '../../hooks/useFavorites'
import HeartIcon from './HeartIcon'

// Favorilere ekle / çıkar butonu.
// props: type ('character' | 'spell' | 'potion' | 'book'), item (API kaydı)
//        withLabel → detay sayfalarında yazılı büyük buton
function FavoriteButton({ type, item, withLabel = false, className = '' }) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const active = isFavorite(type, item.id)
  const label = active ? 'Remove from favorites' : 'Add to favorites'

  const handleClick = (event) => {
    // Kart bir link olsa bile tıklama sayfa değiştirmesin
    event.preventDefault()
    event.stopPropagation()
    toggleFavorite(type, item)
  }

  // Kalp, durum değişince küçük bir "pıt" animasyonuyla büyür (key değişince yeniden oynar)
  const heart = (
    <motion.span
      key={String(active)}
      initial={{ scale: active ? 0.5 : 1 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 15 }}
      className="flex"
    >
      <HeartIcon filled={active} className={withLabel ? 'h-4 w-4' : 'h-[1.1rem] w-[1.1rem]'} />
    </motion.span>
  )

  if (withLabel) {
    return (
      <motion.button
        type="button"
        onClick={handleClick}
        aria-pressed={active}
        whileTap={{ scale: 0.95 }}
        className={`inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 font-display text-xs uppercase tracking-[0.2em] transition-colors duration-300 ${
          active
            ? 'border-[#e25563]/60 bg-[#e25563]/10 text-rose'
            : 'border-gold/30 text-parchment/80 hover:border-gold/60 hover:text-gold-light'
        } ${className}`}
      >
        {heart}
        {active ? 'Remove from Favorites' : 'Add to Favorites'}
      </motion.button>
    )
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
      whileTap={{ scale: 0.85 }}
      className={`z-10 flex h-9 w-9 items-center justify-center rounded-full border transition duration-300 ${
        active
          ? 'border-[#e25563]/60 bg-ink/85 text-[#e25563]'
          : 'border-gold/30 bg-ink/70 text-parchment/70 hover:border-gold/60 hover:text-gold-light'
      } ${className}`}
    >
      {heart}
    </motion.button>
  )
}

export default FavoriteButton
