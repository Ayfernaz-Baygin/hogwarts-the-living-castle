import Crest from '../ui/Crest'
import Ornament from '../ui/Ornament'

// Küçük dört köşeli yıldız (footer süslerinde tekrar kullanılır)
function Star({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`fill-current ${className}`} aria-hidden="true">
      <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
    </svg>
  )
}

// Sitenin kapanış alanı: ortada arma, slogan ve açıklama. Metinler değişmedi.
// embedded = false : diğer sayfalarda tam genişlikte, hafif taş duvar dokulu ayrı bölüm (index.css → .site-footer)
// embedded = true  : Ana sayfada kapanış sahnesinin alt kısmına yerleşen sade, kompakt hâli (zemin yok)
function Footer({ embedded = false }) {
  return (
    <footer
      className={`site-footer relative z-10 w-full overflow-hidden px-4 text-center ${
        // embedded: telefonda alttaki boşluk büyük → sağ alttaki sabit müzik düğmesi açıklamanın üstüne binmez
        embedded ? 'site-footer--embedded pt-6 pb-20 sm:py-8' : 'py-16 sm:py-20'
      }`}
    >
      {/* üst kenar: ortasında yıldız olan altın çizgi */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 flex items-center justify-center text-gold/70">
        <span className="h-px flex-1 bg-linear-to-r from-transparent to-gold/50" />
        <Star className="mx-3 h-3 w-3" />
        <span className="h-px flex-1 bg-linear-to-l from-transparent to-gold/50" />
      </div>

      <div className="relative mx-auto flex max-w-2xl flex-col items-center">
        {/* arma: arkasında yumuşak altın ışık, iki yanında küçük yıldızlar */}
        <div className="flex items-center gap-5 text-gold/60">
          <Star className="h-2 w-2" />
          <Star className="h-3 w-3" />
          <span className="site-footer__crest">
            <Crest className={`relative ${embedded ? 'h-12 w-10' : 'h-16 w-14'}`} />
          </span>
          <Star className="h-3 w-3" />
          <Star className="h-2 w-2" />
        </div>

        <p className={`${embedded ? 'mt-4' : 'mt-7'} font-display text-xs uppercase tracking-[0.4em] text-gold sm:text-sm`}>
          Draco Dormiens Nunquam Titillandus
        </p>
        <Ornament className={embedded ? 'my-3' : 'my-6'} />
        <p className="max-w-md text-sm leading-relaxed text-mist">
          A fan-made, educational project. Not affiliated with Warner Bros. or J.K. Rowling.
        </p>
      </div>
    </footer>
  )
}

export default Footer
