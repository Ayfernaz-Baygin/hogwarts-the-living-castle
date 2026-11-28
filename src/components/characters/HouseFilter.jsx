import { houses } from '../../data/houses'

// Ev filtresi: "All Houses" + 4 ev.
// value: seçili evin adı ("Gryffindor") ya da '' (hepsi)
// onChange: seçim değişince üst bileşene yeni değeri bildirir
function HouseFilter({ value, onChange }) {
  const options = [{ id: 'all', name: 'All Houses', value: '' }, ...houses.map((h) => ({ ...h, value: h.name }))]

  return (
    <div role="group" aria-label="Filter by house" className="flex flex-wrap justify-center gap-2">
      {options.map((option) => {
        const isActive = value === option.value

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={isActive}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-display text-[0.65rem] uppercase tracking-[0.2em] transition-colors duration-300 ${
              isActive
                ? 'border-gold/70 bg-gold/15 text-gold-light'
                : 'border-gold/20 text-parchment/70 hover:border-gold/50 hover:text-parchment'
            }`}
          >
            {/* ev renginde küçük nokta (All için yıldız) */}
            {option.gradient ? (
              <span className={`h-2.5 w-2.5 rounded-full bg-linear-to-br ${option.gradient}`} aria-hidden="true" />
            ) : (
              <span className="text-gold/70" aria-hidden="true">✦</span>
            )}
            {option.name}
          </button>
        )
      })}
    </div>
  )
}

export default HouseFilter
