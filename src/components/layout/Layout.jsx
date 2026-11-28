import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Navbar from './Navbar'
import Footer from './Footer'
import MagicParticles from '../magic/MagicParticles'
import PageLoader from './PageLoader'
import MusicToggle from '../ui/MusicToggle'
import MagicWand from '../magic/MagicWand'
import SpellSmoke from '../magic/SpellSmoke'
import { noteRoute } from '../../utils/navigation'

// Tüm sayfaların ortak iskeleti.
// <Outlet /> → o anki route'un sayfası buraya yerleşir.
function Layout() {
  // Yeni bir sayfaya geçince en üste kaydır (yoksa detay sayfası listenin kaydırıldığı yerden açılır).
  // Sadece pathname'e bağlı: ?page=2 gibi değişiklikler kaydırmayı tetiklemez.
  const { pathname } = useLocation()
  const [mobileTools, setMobileTools] = useState(null)
  // "başka bir sayfadan gelindi mi?" bilgisini güncelle (sayfalar render olmadan önce)
  noteRoute(pathname)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    // reducedMotion="user": kullanıcı sisteminde "hareketi azalt" açıksa Framer animasyonları sadeleşir
    <MotionConfig reducedMotion="user">
      {/* SpellSmoke: başka bir sayfadan Spells'e girerken tüm ekranı kaplayan duman geçişi */}
      <SpellSmoke>
      <div className="relative flex min-h-screen flex-col overflow-x-clip">
        <div className="magic-backdrop" aria-hidden="true" />
        <MagicParticles count={26} />

        <a href="#main-content" className="site-skip-link">Skip to main content</a>
        <Navbar toolsRef={setMobileTools} />

        {/* pt-20: sabit navbar'ın altında içerik kalmasın */}
        <main id="main-content" tabIndex={-1} className="relative z-10 flex-1 pt-20">
          {/* Suspense: lazy sayfanın kodu inerken PageLoader görünür; navbar ve footer yerinde kalır */}
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>

        {/* Ana sayfada footer bilgileri tam ekran kapanış sahnesinin içinde (Home.jsx) → burada tekrar gösterilmez */}
        {pathname !== '/' && <Footer />}

        {/* Müzik ve asa kontrolleri dar ekranlarda menüde görünür. */}
        <MusicToggle mobileTools={mobileTools} />

        {/* Sihirli asa: imleç, tıklama / dokunma büyüleri, sayfa geçiş dalgası */}
        <MagicWand mobileTools={mobileTools} />
      </div>
      </SpellSmoke>
    </MotionConfig>
  )
}

export default Layout
