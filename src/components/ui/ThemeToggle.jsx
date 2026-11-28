import { AnimatePresence, motion } from 'framer-motion'
import useTheme from '../../hooks/useTheme'

// Lumos / Nox tema düğmesi.
// İkon ŞU ANKİ temayı gösterir: Nox → hilal ay, Lumos → güneş ışığı.
// aria-label ise düğmenin YAPACAĞI işi söyler: "Switch to Lumos theme".
// withLabel: mobil menüde ikonun yanında yazı da gösterilir.
function ThemeToggle({ withLabel = false, className = '' }) {
  const { theme, toggleTheme } = useTheme()
  const isNox = theme === 'nox'
  const nextName = isNox ? 'Lumos' : 'Nox'
  const actionLabel = `Switch to ${nextName} theme`

  // İkon değişirken küçük bir dönerek belirme (hareketi azalt açıksa MotionConfig sadeleştirir)
  const icon = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={theme}
        initial={{ opacity: 0, rotate: -40, scale: 0.6 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        exit={{ opacity: 0, rotate: 40, scale: 0.6 }}
        transition={{ duration: 0.25 }}
        className="flex"
      >
        {isNox ? <MoonIcon /> : <SunIcon />}
      </motion.span>
    </AnimatePresence>
  )

  if (withLabel) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={actionLabel}
        className={`flex w-full items-center justify-between rounded-lg px-4 py-3 text-left transition-colors hover:bg-gold/10 ${className}`}
      >
        <span className="flex items-center gap-3">
          <span className="text-gold-light">{icon}</span>
          <span className="font-display text-sm uppercase tracking-[0.25em] text-parchment/75">
            {isNox ? 'Nox' : 'Lumos'} <span className="normal-case tracking-normal text-mist">· {isNox ? 'night' : 'light'}</span>
          </span>
        </span>
        <span className="text-sm italic text-mist">{actionLabel.replace(' theme', '')}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={actionLabel}
      title={`${isNox ? 'Nox' : 'Lumos'} theme — ${actionLabel.toLowerCase()}`}
      className={`flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 text-gold-light transition-colors duration-300 hover:border-gold/60 hover:bg-gold/10 ${className}`}
    >
      {icon}
    </button>
  )
}

// Nox: hilal ay + küçük yıldız
function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
      <path d="M17 3.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="currentColor" stroke="none" />
    </svg>
  )
}

// Lumos: asa ucundaki ışık gibi güneş — daire + ışınlar
function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.25" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </svg>
  )
}

export default ThemeToggle
