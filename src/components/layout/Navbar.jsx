import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Crest from '../ui/Crest'
import HeartIcon from '../ui/HeartIcon'
import useFavorites from '../../hooks/useFavorites'
import ThemeToggle from '../ui/ThemeToggle'

// Menü bağlantıları tek bir dizide: yeni sayfa eklemek için buraya bir satır yeterli
// Logoya tıklanınca çıkan kısa altın büyü: kalkandan dışa doğru 8 kıvılcım (yön: derece)
const SPELL_SPARKS = [0, 45, 90, 135, 180, 225, 270, 315]

const links = [
  { to: '/', label: 'Home' },
  { to: '/characters', label: 'Characters' },
  { to: '/spells', label: 'Spells' },
  { to: '/potions', label: 'Potions' },
  { to: '/books', label: 'Books' },
  { to: '/houses', label: 'Houses' },
  { to: '/sorting-hat', label: 'Sorting Hat' },
]

function Navbar({ toolsRef }) {
  const [scrolled, setScrolled] = useState(false)  // sayfa kaydırıldı mı?
  const [menuOpen, setMenuOpen] = useState(false)  // mobil menü açık mı?

  // Favori sayısı Context'ten gelir → herhangi bir sayfada kalbe basılınca burası da güncellenir
  const { count } = useFavorites()

  // useEffect: sayfa kaydırmasını dinle; kaydırılınca navbar koyulaşsın
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    // temizlik: bileşen kaldırılınca dinleyiciyi sil
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const closeMenu = () => setMenuOpen(false)

  // Logoya tıklama: menüyü kapat + kısa altın büyü (her tıklamada yeniden başlar; "hareketi azalt" açıksa yok)
  const reducedMotion = useReducedMotion()
  const [spell, setSpell] = useState(0)
  const handleLogoClick = () => {
    closeMenu()
    if (!reducedMotion) setSpell((n) => n + 1)
  }

  // Ana sayfanın en üstünde şeffaf navbar, gece videosunun üzerinde durur →
  // Lumos'ta da yazılar açık renkli (Nox paleti) olmalı. Kaydırınca navbar kendi zeminini alır.
  const { pathname } = useLocation()
  const overNightHero = pathname === '/' && !scrolled && !menuOpen

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || menuOpen
          ? 'border-b border-gold/15 bg-ink/80 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      } ${overNightHero ? 'palette-nox' : ''}`}
    >
      {/* en üstte ince altın ışık çizgisi */}
      <div className="h-px bg-linear-to-r from-transparent via-gold/70 to-transparent" />

      <nav className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link to="/" onClick={handleLogoClick} className="logo group flex items-center gap-3">
          {/* arma: arkasında hover / odakta beliren büyü halkası; tıklanınca altın büyü (görünüm: index.css → NAVBAR — LOGO) */}
          <span className="logo__mark">
            <span className="logo__halo" aria-hidden="true" />
            <Crest animated className="relative h-10 w-9 transition-transform duration-500 group-hover:scale-110" />
            {spell > 0 && (
              <span key={spell} className="logo__spell" aria-hidden="true" onAnimationEnd={(event) => event.target === event.currentTarget && setSpell(0)}>
                {SPELL_SPARKS.map((angle) => (
                  <i key={angle} style={{ '--a': `${angle}deg` }} />
                ))}
              </span>
            )}
          </span>
          <span className="leading-tight">
            <span className="logo__title block font-display text-lg font-bold tracking-[0.2em] text-gilded">
              HOGWARTS
            </span>
            <span className="block font-display text-[0.6rem] uppercase tracking-[0.35em] text-mist">
              The Living Castle
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Masaüstü menü: 1280px ve üzeri (xl). Daha dar ekranlarda menü düğmesi kullanılır →
              7 bağlantı + favoriler + tema düğmesi tablet genişliğinde sıkışmaz. */}
          <ul className="hidden items-center xl:flex">
            {links.map((link, index) => (
              <li key={link.to} className="flex items-center">
                {/* bağlantılar arasında küçük yıldız ayırıcı */}
                {index > 0 && <span className="mx-0.5 text-[0.5rem] text-gold/40" aria-hidden="true">✦</span>}
                <NavLink to={link.to} end={link.to === '/'} className="group relative px-2 py-2">
                  {({ isActive }) => (
                    <>
                      <span
                        className={`nav-label whitespace-nowrap font-display text-xs uppercase tracking-[0.25em] transition-colors duration-300 ${
                          isActive ? 'text-gold-light' : 'text-parchment/65 group-hover:text-parchment'
                        }`}
                      >
                        {link.label}
                      </span>
                      {/* aktif sayfanın altındaki parlayan çizgi; layoutId sayesinde
                          sayfa değişince bir linkten diğerine kayarak geçer */}
                      {isActive && (
                        <motion.span
                          layoutId="nav-glow"
                          className="absolute inset-x-2 -bottom-0.5 h-px bg-linear-to-r from-transparent via-gold-light to-transparent shadow-[0_0_10px_rgb(232_207_143_/_0.9)]"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Favoriler: her ekran boyutunda görünen kalp + sayı rozeti */}
          <NavLink
            to="/favorites"
            onClick={closeMenu}
            aria-label={`Favorites (${count})`}
            title="Favorites"
            className={({ isActive }) =>
              `relative ml-1 flex h-11 w-11 items-center justify-center rounded-full border transition-colors duration-300 ${
                isActive
                  ? 'border-gold/70 bg-gold/10 text-gold-light'
                  : 'border-gold/30 text-parchment/70 hover:border-gold/60 hover:text-gold-light'
              }`
            }
          >
            <HeartIcon filled={count > 0} className={`h-5 w-5 ${count > 0 ? 'text-[#e25563]' : ''}`} />
            {count > 0 && (
              <span
                aria-hidden="true"
                className="palette-nox absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-wine px-1 text-[0.65rem] font-semibold text-parchment ring-2 ring-ink"
              >
                {count > 99 ? '99+' : count}
              </span>
            )}
          </NavLink>

          {/* Lumos / Nox: 640px ve üzerinde burada; telefonda mobil menünün içinde */}
          <ThemeToggle className="hidden sm:flex" />

          {/* Mobil menü butonu */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-gold/30 xl:hidden"
          >
            <span className={`h-px w-5 bg-gold-light transition-transform duration-300 ${menuOpen ? 'translate-y-[3.5px] rotate-45' : ''}`} />
            <span className={`h-px w-5 bg-gold-light transition-transform duration-300 ${menuOpen ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
          </button>
        </div>
      </nav>

      {/* alt çizgide arada bir yavaşça geçen ışık (yalnızca navbar'ın kendi zemini varken) */}
      {(scrolled || menuOpen) && <span className="nav-shimmer" aria-hidden="true" />}

      {/* Mobil menü paneli */}
      <AnimatePresence>
        {menuOpen && (
          <motion.ul
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="flex max-h-[calc(100dvh-5rem)] flex-col gap-1 overflow-y-auto border-t border-gold/10 px-4 pb-6 pt-3 xl:hidden"
          >
            {[...links, { to: '/favorites', label: 'Favorites' }].map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-4 py-3 font-display text-sm uppercase tracking-[0.25em] transition-colors ${
                      isActive ? 'bg-gold/10 text-gold-light' : 'text-parchment/75 hover:bg-white/5'
                    }`
                  }
                >
                  {link.label}
                  {link.to === '/favorites' && count > 0 && (
                    <span className="palette-nox rounded-full bg-wine px-2 py-0.5 text-[0.65rem] tracking-normal text-parchment">{count}</span>
                  )}
                </NavLink>
              </li>
            ))}
            {/* telefonda tema düğmesi menünün içinde (yazılı hali) */}
            <li className="sm:hidden">
              <ThemeToggle withLabel />
            </li>
            <li ref={toolsRef} className="flex flex-wrap items-center gap-3 px-4 pt-2" />
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

export default Navbar
