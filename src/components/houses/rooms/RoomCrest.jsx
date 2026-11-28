import { houseCrestImage } from '../../../data/housePortraits'

// Ortak salon sahnesinin odağındaki ev arması (şömine frizi, göl penceresi, vitray madalyon, pencere göbeği).
// Evin gerçek arma görseli (şeffaf PNG → WebP): oranı korunur.
// Üzerinden arada bir ışık geçer; ışık şeridinin maskesi armanın kendisidir → ışık yalnızca armanın şeklinde görünür.
// Halıya / başlığa gelince arma hafifçe büyüyüp parlar (index.css → "HOUSES — COMMON ROOMS").
//
// props: house, className (evin kendi madalyon / ışık sınıfı), style (sahnedeki konum: at(...))
function RoomCrest({ house, className = '', style }) {
  const src = houseCrestImage(house.id)
  return (
    <span className={`room-crest ${className}`} style={{ ...style, '--crest': `url(${src})` }}>
      <img className="room-crest__img" src={src} alt="" width="640" height="715" decoding="async" />
      <span className="room-crest__glint" />
    </span>
  )
}

export default RoomCrest
