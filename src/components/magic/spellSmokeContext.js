import { createContext, use } from 'react'

// Spells girişindeki duman (SpellSmoke.jsx) ekranı örtüyor mu?
// SpellBook bunu okur: true iken kapalı kitap bekler, duman dağılmaya başlayınca açılır.
// (Ayrı dosyada: bileşen dosyaları yalnızca bileşen dışa aktarmalı → hızlı yenileme / lint kuralı)
export const SpellSmokeContext = createContext(false)
export const useSpellSmokeHeld = () => use(SpellSmokeContext)
