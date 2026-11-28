import Button from './Button'

// Basit sayfalama: ← Önceki | Sayfa X / Y | Sonraki →
// current ve last API'nin pagination bilgisinden gelir.
function Pagination({ current, last, onPageChange }) {
  if (last <= 1) return null // tek sayfa varsa gösterme

  return (
    <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-3 sm:gap-6">
      <Button
        variant="ghost"
        onClick={() => onPageChange(current - 1)}
        disabled={current <= 1}
        className="disabled:pointer-events-none disabled:opacity-30"
      >
        ← Prev
      </Button>

      <p className="font-display text-xs uppercase tracking-[0.2em] text-mist">
        Page <span className="text-gold-light">{current}</span> of {last}
      </p>

      <Button
        variant="ghost"
        onClick={() => onPageChange(current + 1)}
        disabled={current >= last}
        className="disabled:pointer-events-none disabled:opacity-30"
      >
        Next →
      </Button>
    </nav>
  )
}

export default Pagination
