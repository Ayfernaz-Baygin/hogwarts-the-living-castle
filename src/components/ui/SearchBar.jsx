import { useId } from 'react'

// Kontrollü (controlled) arama kutusu:
// değeri (value) üst bileşen tutar, her değişiklik onChange ile yukarı bildirilir.
function SearchBar({ value, onChange, label = 'Search', placeholder = 'Search…' }) {
  const inputId = useId() // label ile input'u eşleştirmek için benzersiz id

  return (
    <div className="relative w-full max-w-xl">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>

      {/* büyüteç ikonu */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gold/70"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l4.5 4.5" />
      </svg>

      <input
        id={inputId}
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-gold/25 bg-coal/80 py-3.5 pl-13 pr-12 text-parchment outline-none transition duration-300 placeholder:italic placeholder:text-mist/60 focus:border-gold/70 focus:shadow-[0_0_28px_-6px_rgb(201_164_92_/_0.5)]"
      />

      {/* metin varsa temizleme butonu */}
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-xl leading-none text-mist transition-colors hover:text-gold-light"
        >
          ×
        </button>
      )}
    </div>
  )
}

export default SearchBar
