// Ana sayfa hero'sunun arka planı: gece kale videosu + video yüklenemezse kullanılan SVG çizimleri.
// Home.jsx'i okunabilir tutmak için buraya ayrıldı.
import { useEffect, useRef, useState } from 'react'

// ---------- Arka plan videosu ----------
// Dosyalar public/videos içinde → Vite onları olduğu gibi kök adresten sunar.
const VIDEO_SRC = '/videos/hogwarts-hero.mp4'
const POSTER_SRC = '/videos/hogwarts-hero-poster.webp' // videonun ilk karesi (video yüklenirken görünür)

// still   : true ise video hiç oynatılmaz ve indirilmez; yalnızca ilk kare (poster) görünür
//           ("hareketi azalt" veya "veri tasarrufu" açıkken)
// onError : video yüklenemezse çağrılır → Home SVG sahnesine geri döner
export function HeroVideo({ still, onError }) {
  const videoRef = useRef(null)

  // Oynat / durdur. play() bir Promise döndürür; tarayıcı otomatik oynatmayı engellerse
  // (ör. iPhone düşük güç modu) hata yutulur ve poster görünmeye devam eder.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (still) video.pause()
    else video.play().catch(() => {})
  }, [still])

  return (
    <video
      ref={videoRef}
      src={VIDEO_SRC}
      poster={POSTER_SRC}
      autoPlay={!still}
      muted
      loop
      playsInline
      preload={still ? 'none' : 'auto'}
      onError={onError}
      aria-hidden="true"
      tabIndex={-1}
      // object-cover: ekranı boşluksuz doldurur. Dar (dikey) ekranda kale sağda kaldığı için
      // görüntü biraz sağa kaydırılır → telefonda da kale görünür.
      className="h-full w-full object-cover object-[68%_50%] sm:object-center"
    />
  )
}

// ---------- Şatonun içi: kapılar açılır, Büyük Salon, kamera merdivenlere ilerler ----------
const INTERIOR_SRC = '/videos/Hogwarts_entrance_sequence_and_tour_d05a777c.mp4'
export const INTERIOR_POSTER = '/videos/castle-doors-poster.webp'  // ilk kare: kapalı kapılar (video yüklenirken)
export const INTERIOR_STILL = '/videos/castle-corridor-still.webp' // son kare (merdivenler): hareketsiz mod ve yedek görsel

// Oynatma durumu bileşenin DIŞINDA tutulur → başka sayfaya gidip Ana sayfaya dönünce de korunur
// (yalnızca sayfa tamamen yenilenince sıfırlanır).
// time: duraklatıldığı an (sn), finished: video bir kez sonuna kadar oynadı mı?
const interiorPlayback = { time: 0, finished: false }

// Giriş videosu — loop YOK, baştan sona yalnızca BİR KEZ oynar.
// - Sayfa açılınca İNDİRİLMEZ: kullanıcı aşağı kaydırıp bölüme yaklaşınca yüklenir.
// - Bölüm ekrandayken oynar; oynarken ekrandan çıkarsa duraklar, geri gelince kaldığı yerden devam eder.
// - Bitince son karede (merdivenler) durur ve bir daha hiçbir koşulda oynatılmaz.
// still   : true ise video hiç yüklenmez, son kare görseli gösterilir ("hareketi azalt" / "veri tasarrufu")
// onError : video yüklenemezse çağrılır → Home yedek görseli gösterir
export function InteriorVideo({ still, onError }) {
  const boxRef = useRef(null)
  const videoRef = useRef(null)
  const [near, setNear] = useState(false) // bölüm ekrana yaklaştı mı? (videoyu ancak o zaman yükle)
  // Daha önce bittiyse (ör. başka sayfadan dönüldü) kapılar yerine baştan son kare gösterilir
  const [finishedBefore] = useState(() => interiorPlayback.finished)

  // 1) Yaklaşınca yükle
  useEffect(() => {
    if (still || near) return
    // Bölüm hero'nun hemen altında: ilk açılışta yalnızca ekranın alt kenarına "değer" (görünen alan 0).
    // Kullanıcı aşağı kaydırmaya başlayıp sahnenin ilk pikseli görününce yükleme başlar.
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.intersectionRatio > 0) setNear(true) },
      { threshold: [0, 0.01] },
    )
    observer.observe(boxRef.current)
    return () => observer.disconnect()
  }, [still, near])

  // 2) Görünürken oynat (yalnızca bitmediyse), ekrandan çıkınca duraklat
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (interiorPlayback.finished) return // bitti → bir daha asla oynatma
        if (entry.intersectionRatio >= 0.5) {
          // sahnenin yarısı göründü → kaldığı yerden (ilk seferde baştan, kapılardan) oynar
          video.play().catch(() => {}) // tarayıcı engellerse poster görünmeye devam eder
        } else if (entry.intersectionRatio === 0) {
          // tamamen ekran dışında (kenara değmesi "görünür" sayılmaz) → duraklat, konumu hatırla
          video.pause()
          interiorPlayback.time = video.currentTime
        }
      },
      { threshold: [0, 0.5] },
    )
    observer.observe(boxRef.current)
    return () => {
      observer.disconnect()
      // başka sayfaya geçilirken de konumu hatırla (dönünce kaldığı yerden devam eder)
      if (!interiorPlayback.finished) interiorPlayback.time = video.currentTime
    }
  }, [near])

  // 3) Video yüklenince: önceki konuma git (bittiyse son kareye)
  const handleLoadedMetadata = (event) => {
    const video = event.currentTarget
    video.currentTime = interiorPlayback.finished ? video.duration : interiorPlayback.time
  }
  // 4) Bitti: tarayıcı videoyu son karede bırakır; bunu kalıcı olarak işaretle
  const handleEnded = (event) => {
    interiorPlayback.finished = true
    interiorPlayback.time = event.currentTarget.duration
  }

  return (
    <div ref={boxRef} className="absolute inset-0">
      {still ? (
        <img src={INTERIOR_STILL} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
      ) : (
        near && (
          <video
            ref={videoRef}
            src={INTERIOR_SRC}
            // daha önce bittiyse kapılar bir an bile görünmesin: poster de son kare olur
            poster={finishedBefore ? INTERIOR_STILL : INTERIOR_POSTER}
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={handleEnded}
            onError={onError}
            aria-hidden="true"
            tabIndex={-1}
            // object-cover: ekranı doldurur; kapılar, salonun orta yolu ve merdivenler tam ortada → telefonda da görünür
            className="h-full w-full object-cover object-center"
          />
        )
      )}
    </div>
  )
}

// ===== Yedek sahne: video yüklenemezse Home bu iki SVG çizimini gösterir =====

// ---------- Büyük Salon'un gotik penceresi ----------
export function GreatHallWindow({ className = '' }) {
  return (
    <svg viewBox="0 0 600 700" fill="none" className={className} aria-hidden="true">
      <defs>
        {/* pencereden içeri süzülen ışık */}
        <linearGradient id="window-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8cf8f" stopOpacity="0.16" />
          <stop offset="0.7" stopColor="#e8cf8f" stopOpacity="0.03" />
          <stop offset="1" stopColor="#e8cf8f" stopOpacity="0" />
        </linearGradient>
        {/* aşağı doğru kaybolan altın çerçeve */}
        <linearGradient id="window-stroke" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9a45c" stopOpacity="0.55" />
          <stop offset="1" stopColor="#c9a45c" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* dış kemer */}
      <path
        d="M60 700 V300 Q60 110 300 30 Q540 110 540 300 V700"
        fill="url(#window-light)"
        stroke="url(#window-stroke)"
        strokeWidth="2"
      />
      {/* iç kemer */}
      <path d="M95 700 V310 Q95 140 300 72 Q505 140 505 310 V700" stroke="url(#window-stroke)" strokeOpacity="0.6" />
      {/* gül pencere */}
      <circle cx="300" cy="170" r="40" stroke="url(#window-stroke)" strokeOpacity="0.6" />
      <circle cx="300" cy="170" r="14" stroke="url(#window-stroke)" strokeOpacity="0.5" />
      {/* orta dikme ve yatay kiriş */}
      <path d="M300 210 V700 M95 400 H505" stroke="url(#window-stroke)" strokeOpacity="0.5" />
      {/* iki küçük sivri kemer */}
      <path
        d="M125 400 V330 Q125 270 205 240 Q285 270 285 330 V400 M315 400 V330 Q315 270 395 240 Q475 270 475 330 V400"
        stroke="url(#window-stroke)"
        strokeOpacity="0.4"
      />
    </svg>
  )
}

// ---------- Kale silüeti ----------
// Her kule: [x, y, genişlik, çatı yüksekliği]  (çatı 0 ise düz duvar)
const towers = [
  [170, 220, 100, 0],
  [260, 160, 34, 55],
  [300, 195, 120, 0],
  [410, 125, 44, 70],
  [460, 175, 150, 0],
  [600, 100, 50, 80],
  [688, 55, 64, 50], // ana kule (ortada)
  [770, 105, 48, 75],
  [825, 180, 150, 0],
  [960, 130, 42, 65],
  [1010, 195, 120, 0],
  [1120, 165, 34, 50],
  [1160, 225, 110, 0],
]

// Işığı yanan pencereler: [x, y]
const litWindows = [
  [705, 90], [727, 90], [716, 130], [616, 135], [783, 140], [425, 160],
  [975, 165], [350, 225], [520, 210], [880, 215], [1060, 230], [272, 195], [1132, 200],
]

const GROUND = 320 // SVG'nin alt kenarı

export function CastleSilhouette({ className = '' }) {
  return (
    <svg
      viewBox="0 0 1440 320"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
    >
      <g fill="#060504">
        {/* tepeler */}
        <path d="M0 320 V250 Q200 220 400 240 T800 230 T1200 235 T1440 225 V320 Z" />
        {/* kuleler ve duvarlar */}
        {towers.map(([x, y, width, roof]) => (
          <g key={x}>
            <rect x={x} y={y} width={width} height={GROUND - y} />
            {roof > 0 && <polygon points={`${x - 5},${y} ${x + width / 2},${y - roof} ${x + width + 5},${y}`} />}
          </g>
        ))}
      </g>

      {/* pencere ışıkları */}
      <g fill="#e8cf8f">
        {litWindows.map(([x, y], index) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="5"
            height="10"
            rx="2"
            className="window-glow"
            style={{ animationDelay: `${-index * 1.3}s` }}
          />
        ))}
      </g>
    </svg>
  )
}
