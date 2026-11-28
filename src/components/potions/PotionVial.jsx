import { useId } from 'react'

// Cam iksir şişesi (saf SVG). color prop'u sıvının rengini belirler.
// Kartta kullanılıyor; ileride Potion Detail sayfasında büyük boyutta da kullanılabilir.
// Kabarcık ve buhar yalnızca kart hover edildiğinde hareket eder (index.css → .potion-*)
function PotionVial({ color, className = '' }) {
  // Aynı sayfada 24 şişe var → her SVG'nin clipPath/gradient id'si benzersiz olmalı.
  // useId benzersiz bir değer üretir; içindeki ":" gibi karakterleri temizliyoruz.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  // Yuvarlak dipli şişe: dar boyun + daire gövde
  const flask = 'M34 14 H46 V42 A30 30 0 1 1 34 42 Z'

  return (
    <svg viewBox="0 -18 80 128" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-flask`}>
          <path d={flask} />
        </clipPath>
        <linearGradient id={`${id}-liquid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.95" />
          <stop offset="1" stopColor={color} stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* buhar — hover'da belirip yükselir */}
      <path className="potion-steam" d="M37 0 C33 -5 41 -9 37 -15" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <path className="potion-steam" d="M43 -2 C47 -7 39 -10 43 -16" fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" />

      {/* şişenin içi (clipPath sayesinde sıvı şişenin dışına taşmaz) */}
      <g clipPath={`url(#${id}-flask)`}>
        <rect x="0" y="0" width="80" height="110" fill="rgb(236 224 200 / 0.05)" />
        <g className="potion-liquid">
          <rect x="0" y="62" width="80" height="50" fill={`url(#${id}-liquid)`} />
          {/* sıvının yüzeyi */}
          <ellipse cx="40" cy="62" rx="30" ry="2.5" fill={color} />
        </g>
        {/* kabarcıklar */}
        <circle className="potion-bubble" cx="32" cy="92" r="2" fill="#fff" />
        <circle className="potion-bubble" cx="46" cy="96" r="1.5" fill="#fff" />
        <circle className="potion-bubble" cx="40" cy="86" r="1.2" fill="#fff" />
      </g>

      {/* cam kenarı ve parlama */}
      <path d={flask} fill="none" stroke="rgb(236 224 200 / 0.45)" strokeWidth="1.2" />
      <path d="M22 60 C16 68 15 80 19 90" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />

      {/* şişe ağzı + mantar tıpa */}
      <rect x="32" y="12" width="16" height="3" rx="1.5" fill="rgb(236 224 200 / 0.55)" />
      <rect x="34.5" y="4" width="11" height="9" rx="2" fill="#7a5638" />
    </svg>
  )
}

export default PotionVial
