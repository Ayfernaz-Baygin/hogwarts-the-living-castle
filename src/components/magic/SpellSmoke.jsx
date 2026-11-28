import { useEffect, useEffectEvent, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SpellSmokeContext } from './spellSmokeContext'

// =========================================================
// SpellSmoke — Spells sayfasına girerken ekranı kaplayan büyülü duman (Layout'ta bir kez kullanılır)
//
// Potion Atelier'deki şişe dumanının (PotionAtelier.jsx) tüm ekrana yayılmış hâli:
//   1) 'rise'  → başka bir sayfadan Spells bağlantısına tıklanınca duman ekranın kenarlarından
//                kıvrılarak yükselir; eski sayfa (navbar dahil) tamamen dumanın arkasında kalır.
//   2) 'veil'  → duman ekranı örterken route değişir; Spells sayfasının kodu ve kitabı hazırlanır.
//   3) 'clear' → ortada bir ışık parlar, duman kenarlara çekilerek dağılır ve kapalı kitap görünür.
//                Kitabın açılış animasyonu (SpellBook.jsx) tam bu anda başlar → iki animasyon üst üste binmez.
//
// Yalnızca BAŞKA bir route'tan /spells'e girerken çalışır. Spells içindeki arama, kategori, sayfa
// çevirme ve pagination yalnızca ?query değiştirir → pathname aynı kalır → duman tekrar oynamaz.
// Tarayıcının geri / ileri düğmesiyle Spells'e dönülürse eski sayfa zaten gitmiştir:
// duman ilk karede ekranı örtmüş olarak başlar ve aynı şekilde dağılır.
// "Hareketi azalt" açıksa hiçbir şey yapılmaz; sayfa doğrudan açılır.
// =========================================================

const SPELLS_PATH = '/spells'
const RISE_MS = 850 // duman ekranı örtene kadar
const MIN_VEIL_MS = 250 // ekran örtülü en az bu kadar kalır (duman "nefes alır")
const MAX_VEIL_MS = 5000 // kitap hiç görünmezse (yavaş ağ) en fazla bu kadar beklenir
const CLEAR_MS = 1300 // dağılma süresi

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Duman bulutları: x/y başlangıç (ekran kenarı, %), tx/ty merkeze doğru yol (vw/vh),
// s ölçek, d gecikme (s), r kıvrılma açısı, tone renk (koyu mor / mor / gümüş)
const VIOLET = '61 34 99'
const PLUM = '92 58 134'
const DEEP = '34 19 56'
const SILVER = '150 140 182'
const PUFFS = [
  { x: 0, y: 100, tx: 22, ty: -30, s: 1.25, d: 0, r: 40, tone: DEEP },
  { x: 100, y: 100, tx: -22, ty: -30, s: 1.25, d: 0.04, r: -40, tone: DEEP },
  { x: 30, y: 108, tx: 6, ty: -40, s: 1.1, d: 0.08, r: 25, tone: VIOLET },
  { x: 70, y: 108, tx: -6, ty: -40, s: 1.1, d: 0.1, r: -25, tone: VIOLET },
  { x: 50, y: 112, tx: 0, ty: -52, s: 1.2, d: 0.14, r: 30, tone: PLUM },
  { x: -6, y: 55, tx: 30, ty: -4, s: 1.05, d: 0.06, r: -35, tone: VIOLET },
  { x: 106, y: 55, tx: -30, ty: -4, s: 1.05, d: 0.08, r: 35, tone: VIOLET },
  { x: -4, y: 12, tx: 26, ty: 18, s: 1, d: 0.16, r: 30, tone: DEEP },
  { x: 104, y: 12, tx: -26, ty: 18, s: 1, d: 0.18, r: -30, tone: DEEP },
  { x: 35, y: -10, tx: 8, ty: 30, s: 0.95, d: 0.22, r: -20, tone: PLUM },
  { x: 65, y: -10, tx: -8, ty: 30, s: 0.95, d: 0.24, r: 20, tone: PLUM },
  { x: 12, y: 85, tx: 24, ty: -22, s: 0.7, d: 0.2, r: 50, tone: SILVER },
  { x: 88, y: 85, tx: -24, ty: -22, s: 0.7, d: 0.22, r: -50, tone: SILVER },
  { x: 20, y: 30, tx: 18, ty: 12, s: 0.6, d: 0.3, r: -45, tone: SILVER },
  { x: 80, y: 30, tx: -18, ty: 12, s: 0.6, d: 0.32, r: 45, tone: SILVER },
  { x: 50, y: 70, tx: 0, ty: -18, s: 0.8, d: 0.34, r: 60, tone: PLUM },
]

// Dumanın içinde süzülen küçük ışıklar: x/y %, gecikme (s), gümüş mü?
const MOTES = [
  { x: 14, y: 72, d: 0.1 }, { x: 24, y: 40, d: 0.5, silver: true }, { x: 33, y: 82, d: 0.3 },
  { x: 41, y: 25, d: 0.7 }, { x: 47, y: 62, d: 0.2, silver: true }, { x: 55, y: 35, d: 0.6 },
  { x: 62, y: 78, d: 0.4 }, { x: 70, y: 48, d: 0.15, silver: true }, { x: 78, y: 22, d: 0.55 },
  { x: 86, y: 66, d: 0.35 }, { x: 8, y: 30, d: 0.65, silver: true }, { x: 92, y: 40, d: 0.25 },
]

// Dağılırken merkezden fırlayan kıvılcımlar (Potion Atelier ile aynı "pa-spark" animasyonu)
const SPARKS = Array.from({ length: 14 }, (_, i) => ({ a: `${(i * 360) / 14 + (i % 2) * 9}deg`, r: `${9 + (i % 3) * 4}rem` }))

function SpellSmoke({ children }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [phase, setPhase] = useState(null) // null | 'rise' | 'veil' | 'clear'

  // pathname değişimini render sırasında yakala (React'in önerdiği "önceki değeri sakla" kalıbı):
  // - bağlantı tıklanmadan Spells'e gelindiyse (geri / ileri düğmesi) → ilk karede ekran örtülü başlar
  // - duman sürerken Spells'ten ayrılındıysa → hemen dağıl
  const [seenPath, setSeenPath] = useState(pathname)
  if (pathname !== seenPath) {
    setSeenPath(pathname)
    if (pathname === SPELLS_PATH && phase === null && !reducedMotion()) setPhase('veil')
    else if (pathname !== SPELLS_PATH && phase === 'veil') setPhase('clear')
  }

  // 1) Spells bağlantısına tıklama: route hemen değişmez, önce duman ekranı örter
  const onLinkClick = useEffectEvent((event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target.closest?.('a[href]')
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return
    const url = new URL(link.href, window.location.href)
    if (url.origin !== window.location.origin || url.pathname !== SPELLS_PATH) return
    const from = window.location.pathname
    if (from === SPELLS_PATH || reducedMotion()) return // Spells içinde ya da hareket azaltılmışsa → normal geçiş

    if (phase === 'rise') {
      event.preventDefault() // duman zaten Spells'e götürüyor → ikinci tıklama yok sayılır
      return
    }
    if (phase !== null) return // önceki duman henüz dağılıyor → normal geçiş (çakışma yok)

    event.preventDefault() // React Router'ın <Link>'i, engellenmiş tıklamada gezinmez
    setPhase('rise')
    setTimeout(() => {
      const here = window.location.pathname
      if (here === from) navigate(url.pathname + url.search + url.hash)
      else if (here !== SPELLS_PATH) {
        setPhase('clear') // duman yükselirken başka yere gidildi → Spells'e zorla götürme
        return
      }
      setPhase('veil')
    }, RISE_MS)
  })
  useEffect(() => {
    const listener = (event) => onLinkClick(event)
    document.addEventListener('click', listener, true) // capture: <Link>'ten önce çalışır
    return () => document.removeEventListener('click', listener, true)
  }, [])

  // 2) Örtülüyken: kitap DOM'a gelince (sayfa kodu + kitap hazır) dağılmaya geç
  useEffect(() => {
    if (phase !== 'veil') return
    const began = Date.now()
    const timer = setInterval(() => {
      const waited = Date.now() - began
      const ready = document.querySelector('.lb-book') || window.location.pathname !== SPELLS_PATH
      if ((ready && waited >= MIN_VEIL_MS) || waited >= MAX_VEIL_MS) {
        clearInterval(timer)
        setPhase('clear')
      }
    }, 50)
    return () => clearInterval(timer)
  }, [phase])

  // 3) Dağılma bitince katmanı kaldır
  useEffect(() => {
    if (phase !== 'clear') return
    const timer = setTimeout(() => setPhase(null), CLEAR_MS)
    return () => clearTimeout(timer)
  }, [phase])

  const held = phase === 'rise' || phase === 'veil'

  return (
    <SpellSmokeContext value={held}>
      {children}

      {phase && (
        <div className="spell-smoke" data-phase={phase} aria-hidden="true">
          <span className="spell-smoke__veil" />
          <span className="spell-smoke__ring" />
          <span className="spell-smoke__wisps spell-smoke__wisps--back" />
          {PUFFS.map((puff, i) => (
            <i
              key={i}
              style={{
                '--x': `${puff.x}%`,
                '--y': `${puff.y}%`,
                '--tx': `${puff.tx}vw`,
                '--ty': `${puff.ty}vh`,
                '--s': puff.s,
                '--d': `${puff.d}s`,
                '--r': `${puff.r}deg`,
                '--tone': puff.tone,
              }}
            />
          ))}
          <span className="spell-smoke__wisps spell-smoke__wisps--front" />
          {MOTES.map((mote, i) => (
            <b key={i} data-silver={mote.silver ? 'true' : undefined} style={{ '--x': `${mote.x}%`, '--y': `${mote.y}%`, '--d': `${mote.d}s` }} />
          ))}
          <span className="spell-smoke__flash" />
          {SPARKS.map((spark, i) => (
            <em key={i} style={{ '--a': spark.a, '--r': spark.r }} />
          ))}
        </div>
      )}
    </SpellSmokeContext>
  )
}

export default SpellSmoke
