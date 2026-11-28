import { useState } from 'react'

// Rastgele partikül listesi üretir (bileşenin DIŞINDA → render'ı saf tutar)
function createParticles(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,          // yatay konum (%)
    size: 1 + Math.random() * 2.5,      // 1–3.5 px
    duration: 14 + Math.random() * 16,  // 14–30 sn
    delay: -Math.random() * 30,         // negatif gecikme: hepsi aynı anda başlamasın
    drift: (Math.random() - 0.5) * 80,  // sağa/sola kayma (px)
  }))
}

// Yukarı doğru süzülen küçük altın ışık zerreleri.
// Animasyonu CSS yapar (index.css → .particle). React yalnızca
// başlangıç konumlarını bir kez üretir; her karede render yok.
function MagicParticles({ count = 24 }) {
  // useState(() => ...) : fonksiyon yalnızca ilk render'da bir kez çalışır
  const [particles] = useState(() => createParticles(count))

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {particles.map((p) => (
        <span
          key={p.id}
          className="particle"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            '--drift': `${p.drift}px`,
          }}
        />
      ))}
    </div>
  )
}

export default MagicParticles
