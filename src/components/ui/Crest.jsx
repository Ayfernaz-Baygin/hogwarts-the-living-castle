// Sitenin özgün arması: altın çerçeveli kalkan ve "H" harfi (saf SVG, görsel dosyası yok)
//
// animated → (navbar logosu) kalkanın kenarından arada bir altın ışık geçer, ortadaki H hafifçe parlar.
// Hareketler seyrek ve yavaştır; görünüm ve zamanlama index.css → "NAVBAR — LOGO".
// Footer gibi diğer yerlerde animated verilmez → arma eskisi gibi sabit kalır.
const SHIELD = 'M20 2 L37 8 V24 C37 35 29 42 20 46 C11 42 3 35 3 24 V8 Z'

function Crest({ className = 'h-10 w-9', animated = false }) {
  return (
    <svg viewBox="0 0 40 48" className={`${className} ${animated ? 'crest crest--animated' : ''}`} aria-hidden="true">
      <defs>
        <linearGradient id="crest-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3e2b0" />
          <stop offset="1" stopColor="#9a7638" />
        </linearGradient>
      </defs>
      {/* dış kalkan */}
      <path d={SHIELD} fill="#16130f" stroke="url(#crest-gold)" strokeWidth="1.5" />
      {/* iç ince çizgi */}
      <path
        d="M20 7 L32 11 V24 C32 32 26.5 37.5 20 40.5 C13.5 37.5 8 32 8 24 V11 Z"
        fill="none"
        stroke="url(#crest-gold)"
        strokeOpacity="0.35"
        strokeWidth="0.75"
      />
      <text x="20" y="29.5" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="16" fontWeight="700" fill="url(#crest-gold)">
        H
      </text>
      {animated && (
        <>
          {/* kalkanın kenarı boyunca yavaşça ilerleyen kısa bir ışık (pathLength=100 → kesik çizgi uzunlukları %) */}
          <path className="crest__edge" d={SHIELD} pathLength="100" fill="none" stroke="#fff3c8" strokeWidth="1.6" strokeLinecap="round" />
          {/* H harfinin üzerinde hafif parıltı (aynı harfin açık renkli kopyası, opaklığı değişir) */}
          <text className="crest__glow" x="20" y="29.5" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="16" fontWeight="700" fill="#fff6dc">
            H
          </text>
        </>
      )}
    </svg>
  )
}

export default Crest
