import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

// =========================================================
// MagicWand — tüm sayfalarda ortak "sihirli asa" sistemi (Layout'ta bir kez kullanılır)
//
// - Masaüstü (fare): Ana sayfadaki asa imleci her sayfada kullanılır (index.css → html[data-wand="on"]).
//   Asanın ucunda altın bir ışık durur; fare hareket ettikçe arkasında birkaç zerre süzülür.
// - Tıklama: altın kıvılcımlar, iki büyü halkası ve dönen bir ışık izi.
// - Dokunmatik ekran: imleç yok; dokunulan noktada daha küçük bir büyü efekti.
// - Sayfa değişince ekranda kısa bir büyü dalgası yayılır.
// - Sağ alttaki küçük asa düğmesi (müzik düğmesinin üstünde) efektleri açar / kapatır; seçim hatırlanır.
//
// Performans: React her harekette yeniden render ETMEZ. Efektler, Web Animations API
// (element.animate) ile yalnızca transform / opacity canlandırır ve bitince silinir.
// Sürekli çalışan tek şey asa ucundaki küçük ışığın yavaş nabzıdır (yalnızca fare sayfadayken).
// "Hareketi azalt" açıksa: zerre, kıvılcım, halka ve dalga YOK; yalnızca imleç ve sabit uç ışığı kalır.
// Renkler index.css'te (.wand-fx) — Nox ve Lumos'a göre değişir.
// =========================================================

const STORAGE_KEY = 'hogwarts-wand'
const TRAIL_SIZE = 16 // aynı anda en fazla kaç iz zerresi (yeniden kullanılır)
const MAX_SPELLS = 4 // aynı anda en fazla kaç tıklama efekti

// Kayıtlı seçim (localStorage kapalı / bozuksa: açık)
function readSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Küçük yardımcı: class'lı bir eleman oluştur ve kaba ekle
function addElement(parent, tag, className) {
  const element = document.createElement(tag)
  element.className = className
  parent.appendChild(element)
  return element
}

// ---------- Tıklama / dokunma büyüsü: kıvılcımlar + halkalar + dönen ışık izi ----------
let activeSpells = 0
function castSpell(layer, x, y, small) {
  if (activeSpells >= MAX_SPELLS) return
  activeSpells += 1

  const spell = addElement(layer, 'div', `wand-fx__spell${small ? ' wand-fx__spell--small' : ''}`)
  spell.style.left = `${x}px`
  spell.style.top = `${y}px`
  const animations = []
  const ease = 'cubic-bezier(0.16, 1, 0.3, 1)'

  // iki büyü halkası (biri biraz gecikmeli)
  ;[0, 110].forEach((delay, i) => {
    const ring = addElement(spell, 'span', 'wand-fx__ring')
    animations.push(
      ring.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.15)', opacity: 1 },
          { transform: `translate(-50%, -50%) scale(${i ? 1.25 : 1})`, opacity: 0 },
        ],
        { duration: 650, delay, easing: ease, fill: 'backwards' },
      ),
    )
  })

  // ışık izi: halkanın etrafında dönen kuyruklu bir ışık
  const arc = addElement(spell, 'span', 'wand-fx__arc')
  animations.push(
    arc.animate(
      [
        { transform: 'translate(-50%, -50%) rotate(0deg) scale(0.5)', opacity: 1 },
        { transform: 'translate(-50%, -50%) rotate(320deg) scale(1.05)', opacity: 0 },
      ],
      { duration: 700, easing: 'ease-out' },
    ),
  )

  // altın kıvılcımlar: her yöne fırlar
  const count = small ? 7 : 11
  for (let i = 0; i < count; i += 1) {
    const spark = addElement(spell, 'i', 'wand-fx__spark')
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5
    const distance = (small ? 26 : 38) + Math.random() * (small ? 16 : 26)
    const dx = Math.cos(angle) * distance
    const dy = Math.sin(angle) * distance
    animations.push(
      spark.animate(
        [
          { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 8}px)) scale(0.2)`, opacity: 0 },
        ],
        { duration: 600 + Math.random() * 250, easing: ease },
      ),
    )
  }

  // hepsi bitince temizle (sayfada iz kalmaz)
  Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
    spell.remove()
    activeSpells -= 1
  })
}

// ---------- Sayfa geçişi: ekrana yayılan kısa büyü dalgası ----------
function castWave(layer, x, y) {
  const wave = addElement(layer, 'div', 'wand-fx__wave')
  // dalga, en uzak köşeye kadar ulaşacak büyüklükte
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  wave.style.left = `${x}px`
  wave.style.top = `${y}px`
  wave.style.width = wave.style.height = `${radius * 2}px`
  wave
    .animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.02)', opacity: 0.9 },
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 },
      ],
      { duration: 750, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
    .finished.finally(() => wave.remove())
}

function MagicWand({ mobileTools }) {
  const [enabled, setEnabled] = useState(readSaved)
  const layerRef = useRef(null) // efektlerin çizildiği katman
  const tipRef = useRef(null) // asa ucundaki ışık
  const pointerRef = useRef(null) // son imleç / dokunma konumu (dalga oradan yayılır)
  const { pathname } = useLocation()
  const firstPath = useRef(true)

  // 1) Açık / kapalı: <html data-wand="on|off"> (imleç CSS'i buna bakar) + seçimi hatırla
  useEffect(() => {
    document.documentElement.dataset.wand = enabled ? 'on' : 'off'
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
    } catch {
      // gizli sekme vb. → yalnızca bu oturum için geçerli
    }
  }, [enabled])

  // 2) İmleç ve dokunma efektleri (yalnızca açıkken dinlenir)
  useEffect(() => {
    if (!enabled) return undefined
    const layer = layerRef.current
    const tip = tipRef.current
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')

    // iz zerreleri: baştan oluşturulur ve sırayla yeniden kullanılır
    const motes = Array.from({ length: TRAIL_SIZE }, () => addElement(layer, 'i', 'wand-fx__mote'))
    let moteIndex = 0
    let frame = 0
    let x = 0
    let y = 0
    let lastMote = { x: 0, y: 0, time: 0 }
    let touchStart = null

    // uç ışığı ekran yenilemesiyle birlikte taşınır (requestAnimationFrame: karede en fazla bir kez)
    const moveTip = () => {
      frame = 0
      tip.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }

    const onPointerMove = (event) => {
      if (event.pointerType !== 'mouse' || !finePointer.matches) return
      x = event.clientX
      y = event.clientY
      pointerRef.current = { x, y }
      tip.dataset.visible = 'true'
      if (!frame) frame = requestAnimationFrame(moveTip)

      // hareket ederken arkada süzülen zerreler (seyrek: 50 ms ve 14 px'te bir)
      if (reducedMotion()) return
      const now = performance.now()
      if (now - lastMote.time < 50 || Math.hypot(x - lastMote.x, y - lastMote.y) < 14) return
      lastMote = { x, y, time: now }
      const mote = motes[moteIndex]
      moteIndex = (moteIndex + 1) % TRAIL_SIZE
      const drift = (Math.random() - 0.5) * 16
      mote.animate(
        [
          { transform: `translate3d(${x}px, ${y}px, 0) scale(1)`, opacity: 0.95 },
          { transform: `translate3d(${x + drift}px, ${y + 16}px, 0) scale(0.2)`, opacity: 0 },
        ],
        { duration: 650, easing: 'ease-out' },
      )
    }

    // fare pencereden çıkınca uç ışığı söner
    const onPointerOut = (event) => {
      if (!event.relatedTarget) tip.dataset.visible = 'false'
    }

    // fare: basıldığı anda büyü. Dokunma: kaydırma değilse (kısa ve az hareketli) bırakınca küçük büyü.
    const onPointerDown = (event) => {
      if (event.pointerType === 'mouse') {
        if (event.button !== 0) return
        pointerRef.current = { x: event.clientX, y: event.clientY }
        if (!reducedMotion()) castSpell(layer, event.clientX, event.clientY, false)
      } else {
        touchStart = { x: event.clientX, y: event.clientY, time: performance.now() }
      }
    }
    const onPointerUp = (event) => {
      if (event.pointerType === 'mouse' || !touchStart) return
      const moved = Math.hypot(event.clientX - touchStart.x, event.clientY - touchStart.y)
      const quick = performance.now() - touchStart.time < 600
      touchStart = null
      if (moved > 12 || !quick) return // kaydırma / uzun basma → efekt yok
      pointerRef.current = { x: event.clientX, y: event.clientY }
      if (!reducedMotion()) castSpell(layer, event.clientX, event.clientY, true)
    }

    // passive: dinleyiciler kaydırmayı / tıklamayı hiç geciktirmez
    const options = { passive: true, capture: true }
    window.addEventListener('pointermove', onPointerMove, options)
    window.addEventListener('pointerdown', onPointerDown, options)
    window.addEventListener('pointerup', onPointerUp, options)
    document.addEventListener('pointerout', onPointerOut, options)

    return () => {
      window.removeEventListener('pointermove', onPointerMove, options)
      window.removeEventListener('pointerdown', onPointerDown, options)
      window.removeEventListener('pointerup', onPointerUp, options)
      document.removeEventListener('pointerout', onPointerOut, options)
      cancelAnimationFrame(frame)
      motes.forEach((mote) => mote.remove())
      tip.dataset.visible = 'false'
    }
  }, [enabled])

  // 3) Sayfa değişince kısa büyü dalgası (ilk açılışta değil)
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false
      return
    }
    if (!enabled || reducedMotion() || !layerRef.current) return
    const from = pointerRef.current ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    castWave(layerRef.current, from.x, from.y)
  }, [pathname, enabled])

  const renderToggle = (mobile) => (
    <button
      type="button"
      data-wand-toggle
      onClick={() => setEnabled((value) => !value)}
      aria-pressed={enabled}
      aria-label={enabled ? 'Turn wand effects off' : 'Turn wand effects on'}
      className={`wand-toggle group h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-ink/80 text-gold-light shadow-[0_0_18px_-6px_var(--glow-soft)] backdrop-blur-md transition-colors duration-300 hover:border-gold/70 hover:bg-ink/90 ${mobile ? "relative flex" : "fixed bottom-[5rem] right-6 z-40 hidden xl:flex"}`}
    >
      <WandIcon lit={enabled} />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-full hidden xl:block top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-full border border-gold/30 bg-ink/90 px-3 py-1 font-display text-[0.65rem] uppercase tracking-[0.25em] text-gold-light opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {enabled ? 'Wand on' : 'Wand off'}
      </span>
    </button>
  )

  return (
    <>
      {/* efekt katmanı: tıklamaları ASLA engellemez (pointer-events: none) */}
      <div ref={layerRef} aria-hidden="true" className="wand-fx">
        {enabled && <span ref={tipRef} className="wand-fx__tip" data-visible="false" />}
      </div>

      {/* Asa düğmesi: müzik düğmesinin hemen üstünde (yan yana olsa müzik etiketi üstüne binerdi) */}

      {renderToggle(false)}
      {mobileTools && createPortal(renderToggle(true), mobileTools)}
    </>
  )
}

// Asa ikonu: açıkken ucu yanar, kapalıyken sönük ve üstü çizili
function WandIcon({ lit }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M4 20 15.5 8.5" opacity={lit ? 1 : 0.6} />
      <path d="M13.5 10.5 16 13" opacity={lit ? 1 : 0.6} />
      {lit ? (
        <>
          <circle cx="17.5" cy="6.5" r="1.6" fill="currentColor" className="wand-toggle__tip" />
          <path d="M17.5 1.8v1.6M17.5 9.6v1.6M12.8 6.5h1.6M20.6 6.5h1.6M14.4 3.4l1 1M19.6 8.6l1 1M20.6 3.4l-1 1" strokeWidth="1.2" />
        </>
      ) : (
        <path d="M3.5 3.5l17 17" />
      )}
    </svg>
  )
}

export default MagicWand
