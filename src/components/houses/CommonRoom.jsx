import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { endpoints } from '../../api/client'
import useFetch from '../../hooks/useFetch'
import { houseStyle } from '../../data/houses'
import { founderImage, houseCrestImage } from '../../data/housePortraits'
import { cameFromAnotherPage } from '../../utils/navigation'
import Button from '../ui/Button'
import GryffindorRoom from './rooms/GryffindorRoom'
import SlytherinRoom from './rooms/SlytherinRoom'
import RavenclawRoom from './rooms/RavenclawRoom'
import HufflepuffRoom from './rooms/HufflepuffRoom'

// =========================================================
// CommonRoom — ev sayfasının üst bölümü: evin ortak salonu
//
// Her evin kendi büyük sahnesi var (rooms/ klasörü): ateş, göl, yıldızlar, güneş.
// Sahnenin içine yerleştirilenler (hepsi gerçek veri):
//   - evin arması: sahnenin odak noktasında hareketli SVG arma (halıya / başlığa gelince canlanır)
//     ve duvar halısında büyük arma görseli (yerel dosya: public/images/houses/crests)
//   - evin değerleri bir duvar halısında (houses.js → traits) + evin renklerinde iki kurdele
//   - kurucunun portresi: görsel yerel dosyada (~380 px → küçük gösterilir); ad ve bağlantı PotterDB'den
//   - kurucu / hayvan / element / renkler ve arşivdeki üye sayısı (API'den)
// Başka bir sayfadan gelindiyse (ör. Büyük Salon'daki kapıdan) kısa bir giriş animasyonu oynar.
// Görünüm: index.css → "HOUSES — COMMON ROOMS"
// =========================================================

const ROOMS = {
  gryffindor: GryffindorRoom,
  slytherin: SlytherinRoom,
  ravenclaw: RavenclawRoom,
  hufflepuff: HufflepuffRoom,
}

const ENTRANCE_MS = 2400
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Kurucunun portresi: tablo çerçevesi + pirinç isim plakası.
// Görsel yerel dosyadır (sayfa dış bağlantıya bağımlı değil); PotterDB kaydı plakadaki bağlantı için kullanılır.
// Görsel yüklenemezse çerçevede kurucunun baş harfleri yazılı bir tuval kalır.
function FounderPortrait({ house }) {
  const { data, status } = useFetch(endpoints.charactersByName([house.founder]))
  const [imageFailed, setImageFailed] = useState(false)
  const founder = status === 'success' ? data.find((character) => character.name === house.founder) : null
  const showImage = !imageFailed
  const initials = house.founder
    .split(' ')
    .map((word) => word[0])
    .join('')

  return (
    <figure className="room-painting">
      <span className="room-painting__cord" aria-hidden="true" />
      <div className="room-painting__frame">
        <div className="room-painting__canvas" data-state={showImage ? 'image' : 'missing'}>
          {showImage ? (
            <img
              src={founderImage(house.id)}
              alt={`Portrait of ${house.founder}`}
              width="190"
              height="250"
              loading="eager"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span className="room-painting__monogram" aria-hidden="true">
              {initials}
            </span>
          )}
          {/* tablo "canlı": arada bir tuvalin üzerinden ışık geçer */}
          <span className="room-painting__sheen" aria-hidden="true" />
        </div>
      </div>
      <figcaption className="room-painting__plate">
        {founder ? (
          <Link to={`/characters/${founder.slug}`} className="room-painting__name">
            {house.founder}
          </Link>
        ) : (
          <span className="room-painting__name">{house.founder}</span>
        )}
        <span className="room-painting__role">Founder of the House</span>
      </figcaption>
    </figure>
  )
}

// Duvar halısı: evin değerleri (houses.js → traits) + çubuktan sarkan iki renk kurdelesi
function Tapestry({ house }) {
  const traits = house.traits.split(' · ')
  return (
    <figure className="room-tapestry">
      <span className="room-tapestry__rod" aria-hidden="true" />
      <span className="room-tapestry__ribbons" aria-hidden="true">
        <i style={{ background: house.colors.primary }} />
        <i style={{ background: house.colors.accent }} />
      </span>
      <div className="room-tapestry__cloth">
        <img src={houseCrestImage(house.id)} alt={`${house.name} crest`} width="120" height="134" className="room-tapestry__crest" />
        <figcaption className="room-tapestry__kicker">Virtues of the House</figcaption>
        <ul className="room-tapestry__traits">
          {traits.map((trait) => (
            <li key={trait} data-long={trait.length > 11 || undefined}>
              {trait}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  )
}

// memberCount:  API'nin bu ev için kaydettiği toplam üye sayısı (yüklenirken null)
// memberStatus: o isteğin durumu ('loading' | 'success' | 'error' …) → hata olursa sayı yerine kısa bir not
function CommonRoom({ house, memberCount, memberStatus }) {
  const Scene = ROOMS[house.id]

  // giriş animasyonu yalnızca uygulama içinden gelindiyse (ilk açılışta / yenilemede değil)
  const [entrance, setEntrance] = useState(() => (cameFromAnotherPage() && !reducedMotion() ? 'play' : 'none'))
  useEffect(() => {
    if (entrance !== 'play') return
    const timer = setTimeout(() => setEntrance('none'), ENTRANCE_MS)
    return () => clearTimeout(timer)
  }, [entrance])

  // Yalnızca houses.js'te olan bilgiler
  const facts = [
    ['Founder', house.founder],
    ['Mascot', house.animal],
    ['Element', house.element],
  ]

  return (
    // -mt-20 pt-20: sahne şeffaf menünün altına kadar uzanır
    <section className="room -mt-20 pt-20" data-house={house.id} data-entrance={entrance} style={houseStyle(house)}>
      {Scene && <Scene house={house} />}
      <div className="room__veil" aria-hidden="true" />
      <div className="room__flash" aria-hidden="true" />

      <div className="room__inner">
        <Link to="/houses" className="room__back group">
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">
            ←
          </span>
          All Houses
        </Link>

        <div className="room__layout">
          <header className="room__header">
            <p className="room__eyebrow">The {house.name} Common Room</p>
            <h1 className="room__title">{house.name}</h1>

            <ul className="room__facts">
              {facts.map(([label, value]) => (
                <li key={label}>
                  <span className="room__fact-label">{label}</span>
                  <span>{value}</span>
                </li>
              ))}
              <li>
                <span className="room__fact-label">Colours</span>
                <span aria-hidden="true" className="room__swatch" style={{ background: house.colors.primary }} />
                <span aria-hidden="true" className="room__swatch" style={{ background: house.colors.accent }} />
                <span>{house.colorNames}</span>
              </li>
            </ul>

            {/* arşivdeki toplam üye sayısı (API) */}
            <p className="room__count" aria-live="polite">
              {memberCount == null ? (
                memberStatus === 'error' || memberStatus === 'not-found' ? (
                  'The castle archives could not be reached.'
                ) : (
                  'Consulting the castle archives…'
                )
              ) : (
                <>
                  <strong>{memberCount.toLocaleString('en-US')}</strong> members recorded in the archives
                </>
              )}
            </p>

            <div className="room__actions">
              {/* Characters sayfasındaki ev filtresine bağlantı */}
              <Button to={`/characters?house=${house.name}`} variant="ghost">
                Search {house.name} in Characters
              </Button>
            </div>
          </header>

          <Tapestry house={house} />
          <FounderPortrait key={house.id} house={house} />
        </div>
      </div>
    </section>
  )
}

export default CommonRoom
