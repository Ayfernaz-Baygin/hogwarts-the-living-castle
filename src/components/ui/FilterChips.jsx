// Genel amaçlı seçim düğmeleri (chip). Aynı anda tek seçenek seçilir.
// options: [{ value: 'Charm', label: 'Charm' }, ...]
// value: seçili değer, onChange: yeni değeri üst bileşene bildirir
function FilterChips({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap justify-center gap-2">
      {options.map((option) => {
        const isActive = value === option.value

        return (
          <button
            key={option.value || 'all'}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={isActive}
            className={`rounded-full border px-4 py-2 font-display text-[0.65rem] uppercase tracking-[0.2em] transition-colors duration-300 ${
              isActive
                ? 'border-gold/70 bg-gold/15 text-gold-light'
                : 'border-gold/20 text-parchment/70 hover:border-gold/50 hover:text-parchment'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default FilterChips
