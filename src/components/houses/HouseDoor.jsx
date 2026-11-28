import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { houseCrestImage } from '../../data/housePortraits'

// =========================================================
// HouseDoor — Büyük Salon'daki bir evin kapısı (Houses ana sayfası)
//
// Parçalar (dıştan içe):
//   taş kemer (SVG): sivri Gotik kemer, kemer taşları, lento; kemerin içinde (timpanon) evin arması
//   arma: evin gerçek arma görseli (şeffaf PNG → WebP, public/images/houses/crests)
//   kapı kanatları (iki div): evin renginde ahşap, metal kuşaklar ve perçinler, halka tokmaklar
//   kanatların arkasındaki ışık: kapı açılınca görünür
//   parçacıklar: her eve özgü (Gryffindor kıvılcım, Slytherin su halkası, Ravenclaw yıldız + tüy, Hufflepuff ışık + yaprak)
//   isim plakası: ev adı ve özellikleri
//
// Etkileşim:
//   hover / klavye odağı → armanın üzerinden ışık geçer ve arma evin renginde parlar, kemer ışıldar, kanat aralığından ışık sızar, parçacıklar çoğalır
//   tıklama → kanatlar açılır, ışık dışarı taşar, ~1 sn sonra /houses/:id açılır
//   "hareketi azalt" açıksa ya da Ctrl/Cmd/orta tıklama ise → hiç beklemeden normal bağlantı gibi davranır
// Tüm görünüm ve animasyonlar index.css → "HOUSES — THE GREAT HALL" bölümünde.
//
// props: house (houses.js'teki ev), index (giriş animasyonu sırası)
// =========================================================

const OPEN_MS = 1000 // kapının açılıp ışığın taşması bu kadar sürer, sonra sayfa değişir
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Her evin parçacıkları: konum (% — kapıya göre), gecikme (sn), tür.
// İlk 3'ü her zaman yavaşça hareket eder; diğerleri yalnızca hover / odakta görünür (index.css).
const PARTICLES = {
  gryffindor: ['ember', 'ember', 'ember', 'ember', 'ember', 'ember', 'ember', 'ember', 'spark', 'spark'],
  slytherin: ['ripple', 'mote', 'mote', 'ripple', 'mote', 'mote', 'ripple', 'mote', 'mote', 'mote'],
  ravenclaw: ['star', 'feather', 'star', 'star', 'feather', 'star', 'star', 'feather', 'star', 'star'],
  hufflepuff: ['glow', 'leaf', 'glow', 'glow', 'leaf', 'glow', 'leaf', 'glow', 'glow', 'leaf'],
}
const SPOTS = [
  { x: 30, y: 88, d: 0 },
  { x: 62, y: 80, d: -1.6 },
  { x: 46, y: 66, d: -3.1 },
  { x: 20, y: 54, d: -0.8 },
  { x: 76, y: 60, d: -2.3 },
  { x: 38, y: 40, d: -4 },
  { x: 66, y: 34, d: -1.1 },
  { x: 54, y: 92, d: -2.8 },
  { x: 14, y: 76, d: -3.6 },
  { x: 86, y: 84, d: -0.4 },
]

// Kemer taşları: dış ve iç kemer arasındaki derzler (sol yarı; sağ yarı ayna).
// Dış kemer merkezi (160,150) r 160, iç kemer merkezi (158,160) r 128 — açılar dereceyle.
const VOUSSOIRS = Array.from({ length: 6 }, (_, i) => {
  const t = (i + 1) / 7
  const a1 = ((180 + 67.1 * t) * Math.PI) / 180
  const a2 = ((180 + 63 * t) * Math.PI) / 180
  const r = (n) => Math.round(n * 10) / 10
  return `M ${r(160 + 160 * Math.cos(a1))} ${r(150 + 160 * Math.sin(a1))} L ${r(158 + 128 * Math.cos(a2))} ${r(160 + 128 * Math.sin(a2))}`
}).join(' ')

function HouseDoor({ house, index }) {
  const navigate = useNavigate()
  const [opening, setOpening] = useState(false)
  const timer = useRef(null)
  const target = `/houses/${house.id}`

  // sayfadan ayrılırken bekleyen geçişi iptal et
  useEffect(() => () => clearTimeout(timer.current), [])

  const handleClick = (event) => {
    // yeni sekme / pencere isteyen tıklamalar ve "hareketi azalt" → normal bağlantı
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reducedMotion()) return
    event.preventDefault()
    if (opening) return // hızlı çift tıklama: kapı zaten açılıyor
    setOpening(true)
    timer.current = setTimeout(() => navigate(target), OPEN_MS)
  }

  const facts = [house.animal, house.element].filter(Boolean).join(' · ')

  return (
    <li className="door-slot" style={{ '--i': index }}>
      <Link
        to={target}
        className="door"
        data-house={house.id}
        data-opening={opening || undefined}
        onClick={handleClick}
        aria-label={`Enter ${house.name}`}
      >
        <span className="door__portal">
          {/* taş kemer: dış sivri kemer, kemer taşları, iç kemer, lento */}
          <svg className="door__arch" viewBox="0 0 200 360" aria-hidden="true">
            <path className="door__stone" d="M 0 360 V 150 A 160 160 0 0 1 100 8 A 160 160 0 0 1 200 150 V 360 Z" />
            <path className="door__joints" d={`${VOUSSOIRS} M 0 200 H 30 M 0 250 H 30 M 0 300 H 30`} />
            <g transform="translate(200 0) scale(-1 1)">
              <path className="door__joints" d={`${VOUSSOIRS} M 0 200 H 30 M 0 250 H 30 M 0 300 H 30`} />
            </g>
            {/* kilit taşı */}
            <path className="door__keystone" d="M 92 10 L 108 10 L 106 40 L 94 40 Z" />
            {/* iç kemer (timpanon) ve kenarındaki ince altın silme */}
            <path className="door__tympanum" d="M 30 360 V 160 A 128 128 0 0 1 100 46 A 128 128 0 0 1 170 160 V 360 Z" />
            <path className="door__molding" d="M 30 360 V 160 A 128 128 0 0 1 100 46 A 128 128 0 0 1 170 160 V 360" />
            <rect className="door__lintel" x="26" y="146" width="148" height="14" rx="1.5" />
          </svg>

          {/* evin arması (timpanonda): gerçek arma görseli + üzerinden geçen ışık.
              --crest: ışık şeridi yalnızca armanın şeklinde görünsün diye maske olarak da kullanılır */}
          <span className="door__crest" aria-hidden="true" style={{ '--crest': `url(${houseCrestImage(house.id)})` }}>
            <img className="door__crest-img" src={houseCrestImage(house.id)} alt="" width="640" height="715" decoding="async" />
            <span className="door__crest-glint" />
          </span>

          {/* kanatların ardındaki ışık, kanat aralığından sızan ışık ve kanatlar */}
          <span className="door__opening" aria-hidden="true">
            <span className="door__light" />
            <span className="door__leaf door__leaf--left">
              <i className="door__ring" />
            </span>
            <span className="door__leaf door__leaf--right">
              <i className="door__ring" />
            </span>
            <span className="door__seam" />
          </span>

          {/* evin parçacıkları */}
          <span className="door__fx" aria-hidden="true">
            {(PARTICLES[house.id] ?? []).map((kind, i) => (
              <i
                key={i}
                data-kind={kind}
                style={{ left: `${SPOTS[i].x}%`, top: `${SPOTS[i].y}%`, animationDelay: `${SPOTS[i].d}s` }}
              />
            ))}
          </span>

          {/* açılınca dışarı taşan ışık (sayfa geçişini yumuşatır) */}
          <span className="door__flood" aria-hidden="true" />
        </span>

        {/* isim plakası */}
        <span className="door__plaque">
          <h2 className="door__name">{house.name}</h2>
          <span className="door__traits">{house.traits}</span>
          <span className="door__facts">
            Founded by {house.founder}
            {facts ? ` · ${facts}` : ''}
          </span>
        </span>
      </Link>
    </li>
  )
}

export default HouseDoor
