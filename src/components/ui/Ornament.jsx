// Bölümleri ayıran süs çizgisi: ── ✦ ──
function Ornament({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-gold/70 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-linear-to-r from-transparent to-gold/60 sm:w-24" />
      <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current">
        <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
      </svg>
      <span className="h-px w-16 bg-linear-to-l from-transparent to-gold/60 sm:w-24" />
    </div>
  )
}

export default Ornament
