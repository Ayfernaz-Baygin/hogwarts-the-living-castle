// =========================================================
// FrameOrnaments — büyülü portre çerçevesinin süsleri
// (dolaşan ışık, tepedeki elmas ev arması, dört köşe oyması)
//
// Hem galerideki portrelerde (GalleryPortrait) hem de karakter detay sayfasındaki
// büyük portrede (CharacterDetailPage) aynı süsler kullanılır → iki sayfa görsel olarak bütün kalır.
// Görünüm CSS'te: index.css → "CHARACTERS — ENCHANTED PORTRAIT GALLERY" ve "EV ÇERÇEVELERİ".
//
// props: house → findHouse() sonucu (evi bilinmiyorsa null → arma yerine eski altın taş)
// =========================================================

// Ev süsleri (yalnızca çizgi): tepe armasındaki sembol (24 × 24) ve köşe oymasının motifi (32 × 32)
//   Gryffindor → aslan yelesi, Slytherin → yılan, Ravenclaw → kartal kanadı, Hufflepuff → porsuk pençesi
const CRESTS = {
  gryffindor: 'M12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5M10.5 11h.01M13.5 11h.01M10.8 14c.8.6 1.6.6 2.4 0',
  slytherin: 'M15.5 6.5c-2-1.6-6-1-6 1.8 0 3.4 6 2.6 6 6.2 0 3-4.4 3.6-7 1.6M15.5 6.5l1.6-1.2M15.5 6.5l1.9.3M14.6 6.2h.01',
  ravenclaw: 'M12 8.5c-1 0-1.6.8-1.6 1.6 0 .9.7 1.4 1.6 1.4s1.6-.5 1.6-1.4c0-.8-.6-1.6-1.6-1.6M12 11.5V17M10.4 10C7.5 8 5 8.5 3.5 10c2 .3 3.5 1.2 4.5 2.6M13.6 10c2.9-2 5.4-1.5 6.9 0-2 .3-3.5 1.2-4.5 2.6M5.2 12.6l1.6.5M18.8 12.6l-1.6.5M10.5 17l1.5 2 1.5-2',
  hufflepuff: 'M8.5 13.5c0-2 1.6-3.2 3.5-3.2s3.5 1.2 3.5 3.2c0 2-1.6 3.5-3.5 3.5s-3.5-1.5-3.5-3.5M7.6 10.3a1.1 1.4 0 1 0 0 .01M10.3 8a1.1 1.4 0 1 0 0 .01M13.7 8a1.1 1.4 0 1 0 0 .01M16.4 10.3a1.1 1.4 0 1 0 0 .01',
}
const CORNER_MOTIFS = {
  none: 'M12 9.4a2.6 2.6 0 1 0 0 5.2a2.6 2.6 0 1 0 0-5.2M16 12c4 0 6-2 6-5M12 16c0 4-2 6-5 6',
  gryffindor: 'M13 10a3 3 0 1 0 0 6a3 3 0 1 0 0-6M13 6v2M13 18v2M7 13h2M17 13h2M8.8 8.8l1.3 1.3M15.9 15.9l1.3 1.3M17.2 8.8l-1.3 1.3',
  slytherin: 'M22 8c-4-2-9 0-9 4s7 3 7 7-6 4-8 1M22 8l1.5-1.5M22 8l2 .2',
  ravenclaw: 'M11 21c1-6 5-10 12-12-3 2-5 4-6 7M14 16l2.5-.5M15.5 13.5l2.5-.6M17.5 11.3l2.4-.7',
  hufflepuff: 'M13 15.5c0-1.6 1.3-2.6 2.8-2.6s2.8 1 2.8 2.6-1.3 2.8-2.8 2.8-2.8-1.2-2.8-2.8M11.8 12.6h.01M14.4 10.4h.01M17.4 10.4h.01M20 12.6h.01',
}

// Elmas arma: mineli zemin (evin rengi), metal kenar, içte ince pervaz ve evin sembolü.
// className ile başka yerde de (ör. detay sayfasındaki mühürler) kullanılabilir.
export function HouseCrestDiamond({ houseId, className = 'gp-crest' }) {
  return (
    <svg viewBox="0 0 24 32" className={className} aria-hidden="true">
      <polygon points="12,1 23,16 12,31 1,16" className="gp-crest__disc" />
      <polygon points="12,4.5 20.4,16 12,27.5 3.6,16" className="gp-crest__bevel" />
      <path d={CRESTS[houseId]} transform="translate(12 16) scale(0.68) translate(-12 -12)" />
    </svg>
  )
}

// Altın parçacıklar ve kıvılcımlar: x / y başlangıç (%), dx / dy yön (px), d gecikme (s).
// Yalnızca süs, tıklamayı engellemez; hareketleri CSS'te (portre etkinken / data-fx'e göre).
const SPARKS = [
  { x: 12, y: 92, dx: -18, dy: -70, d: 0 },
  { x: 30, y: 98, dx: 8, dy: -95, d: 0.35 },
  { x: 50, y: 94, dx: -6, dy: -80, d: 0.7 },
  { x: 70, y: 99, dx: 14, dy: -100, d: 0.15 },
  { x: 88, y: 90, dx: 20, dy: -66, d: 0.55 },
  { x: 4, y: 40, dx: -34, dy: -22, d: 0.9 },
  { x: 96, y: 30, dx: 34, dy: -26, d: 0.45 },
  { x: 50, y: 2, dx: 0, dy: -40, d: 1.05 },
]

export function PortraitSparks() {
  return (
    <span className="gp-sparks" aria-hidden="true">
      {SPARKS.map((spark, i) => (
        <i
          key={i}
          style={{ '--x': `${spark.x}%`, '--y': `${spark.y}%`, '--dx': `${spark.dx}px`, '--dy': `${spark.dy}px`, '--d': `${spark.d}s` }}
        />
      ))}
    </span>
  )
}

// crestImage: (isteğe bağlı) elmas yerine evin gerçek arma görseli (Houses → portre duvarı kullanır)
function FrameOrnaments({ house, crestImage }) {
  return (
    <>
      <span className="gp-sweep" aria-hidden="true" />
      <span className="gp-sweep gp-sweep--intro" aria-hidden="true" />
      {/* tepede: evin dikey elmas arması (evi bilinmiyorsa eski taş) */}
      {house && crestImage ? (
        <img className="gp-crest gp-crest--image" src={crestImage} alt="" aria-hidden="true" width="640" height="715" decoding="async" />
      ) : house ? (
        <HouseCrestDiamond houseId={house.id} />
      ) : (
        <span className="gp-gem" aria-hidden="true" />
      )}
      {['tl', 'tr', 'bl', 'br'].map((corner) => (
        <svg key={corner} viewBox="0 0 32 32" className={`gp-corner gp-corner--${corner}`} aria-hidden="true">
          <path d="M2 30V12C2 6 6 2 12 2h18" />
          <path d="M7 30V14c0-4 3-7 7-7h16" />
          <path className="gp-corner__motif" d={CORNER_MOTIFS[house?.id] ?? CORNER_MOTIFS.none} />
        </svg>
      ))}
    </>
  )
}

export default FrameOrnaments
