import { createPortal } from 'react-dom'
import useMusic from '../../hooks/useMusic'

// Arka plan müziği düğmesi dar ekranlarda menüde, geniş ekranda sağ alt köşede.
// İkon ŞU ANKİ durumu gösterir: çalıyor → nota + ses dalgası, kapalı → üstü çizili nota.
// Üzerine gelince (veya klavyeyle odaklanınca) küçük bir "Music on / Music off" etiketi belirir.
// aria-pressed: ekran okuyucuya düğmenin açık/kapalı olduğunu söyler.
// data-music-toggle: MusicProvider "ilk etkileşimde başlat" dinleyicisi bu düğmeyi atlar.
function MusicToggle({ mobileTools }) {
  const { playing, available, toggleMusic } = useMusic()

  // Müzik dosyası bulunamazsa işe yaramayan bir düğme göstermeyiz
  if (!available) return null

  const renderToggle = (mobile) => (
    <button
      type="button"
      data-music-toggle
      onClick={toggleMusic}
      aria-pressed={playing}
      aria-label={playing ? 'Turn background music off' : 'Turn background music on'}
      className={`group h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-ink/80 text-gold-light shadow-[0_0_18px_-6px_var(--glow-soft)] backdrop-blur-md transition-colors duration-300 hover:border-gold/70 hover:bg-ink/90 ${mobile ? "relative flex" : "fixed bottom-6 right-6 z-40 hidden xl:flex"}`}
    >
      {playing ? <MusicOnIcon /> : <MusicOffIcon />}

      {/* Kısa açıklama: üzerine gelince / klavye odağında görünür (ekran okuyucu aria-label'ı okur) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-full hidden xl:block top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-full border border-gold/30 bg-ink/90 px-3 py-1 font-display text-[0.65rem] uppercase tracking-[0.25em] text-gold-light opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {playing ? 'Music on' : 'Music off'}
      </span>
    </button>
  )

  return (
    <>
      {renderToggle(false)}
      {mobileTools && createPortal(renderToggle(true), mobileTools)}
    </>
  )
}

// Çalıyor: nota + iki ses dalgası
function MusicOnIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V6l8-2v12" />
      <circle cx="6.5" cy="18" r="2.5" fill="currentColor" fillOpacity="0.25" />
      <circle cx="14.5" cy="16" r="2.5" fill="currentColor" fillOpacity="0.25" />
      <path d="M20 9.5a3 3 0 0 1 0 4M21.8 7.5a6 6 0 0 1 0 8" />
    </svg>
  )
}

// Kapalı: aynı nota, üzerinde çapraz çizgi
function MusicOffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V6l8-2v12" opacity="0.6" />
      <circle cx="6.5" cy="18" r="2.5" opacity="0.6" />
      <circle cx="14.5" cy="16" r="2.5" opacity="0.6" />
      <path d="M3.5 3.5l17 17" />
    </svg>
  )
}

export default MusicToggle
