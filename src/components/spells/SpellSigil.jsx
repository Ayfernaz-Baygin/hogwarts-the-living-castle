// =========================================================
// SpellSigil — büyü okulunun simgesi (yalnızca çizgi, 24 × 24)
// Spells sayfasındaki kartlarda ve büyü kitabının "Schools of Magic" sayfasında kullanılır.
// school: 'offensive' | 'protective' | 'transfiguration' | 'charm' (data/spells.js → getSpellSchool)
// =========================================================
const SIGILS = {
  offensive: 'M13.5 2 5.5 13.2h5.8L10 22l8.5-11.6h-6z', // şimşek: saldırı büyüleri
  protective: 'M12 2.8 19 5.6v5.2c0 4.6-2.9 8.3-7 10.4-4.1-2.1-7-5.8-7-10.4V5.6zM12 7.5v8M8.5 11h7', // kalkan
  transfiguration: 'M12 3.2 19.6 16.4H4.4zM12 20.8 4.4 7.6h15.2z', // iç içe üçgenler: dönüşüm
  charm: 'M12 3l1.8 5.4 5.7 1.6-5.7 1.6L12 17l-1.8-5.4L4.5 10l5.7-1.6zM18.2 15.5l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z', // yıldız
}

function SpellSigil({ school, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d={SIGILS[school] ?? SIGILS.charm} />
    </svg>
  )
}

export default SpellSigil
