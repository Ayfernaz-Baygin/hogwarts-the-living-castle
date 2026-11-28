import { useState } from 'react'
import { houseStyle } from '../../data/houses'
import { houseCrestImage } from '../../data/housePortraits'

// =========================================================
// HouseBanner — Büyük Salon'un tavanından sarkan ev sancağı.
//
// Altın çubuk + evin renginde kumaş (kıvrım gölgeleri), altın kenar şeridi, evin gerçek arma görseli ve
// alt kenarda kırlangıç kuyruğu kesik. Kumaş etkileşim sırasında üst kenarından dalgalanır.
// Giriş animasyonunda yukarıdan aşağı açılır.
// Görünüm: index.css → "HOUSES — THE GREAT HALL" → sancaklar
//
// props: house (houses.js'teki ev), index (sıra: dalga döngüsü ve açılma gecikmesi)
// =========================================================
function HouseBanner({ house, index }) {
  const [pressed, setPressed] = useState(false)

  return (
    <div
      className="hall-banner"
      data-house={house.id}
      data-pressed={pressed || undefined}
      style={{ ...houseStyle(house), '--i': index }}
      role="img"
      aria-label={`${house.name} banner`}
      tabIndex={0}
      onPointerDown={(event) => {
        if (event.isPrimary && event.pointerType !== 'mouse') setPressed(true)
      }}
      onLostPointerCapture={(event) => {
        if (event.isPrimary && event.pointerType !== 'mouse') setPressed(false)
      }}
    >
      <span className="hall-banner__rod" />
      {/* açılma (giriş) ve sallanma ayrı elemanlarda → iki animasyonun transform'u çakışmaz */}
      <span className="hall-banner__unfurl">
        <span className="hall-banner__cloth">
          <img className="hall-banner__crest" src={houseCrestImage(house.id)} alt="" width="640" height="715" decoding="async" />
          <span className="hall-banner__name">{house.name}</span>
        </span>
      </span>
    </div>
  )
}

export default HouseBanner
