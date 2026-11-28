import { useEffect, useState } from 'react'
import { houses } from '../../data/houses'
import { cameFromAnotherPage } from '../../utils/navigation'
import PageTransition from '../../components/layout/PageTransition'
import HallScene from '../../components/houses/HallScene'
import HouseBanner from '../../components/houses/HouseBanner'
import HouseDoor from '../../components/houses/HouseDoor'

// =========================================================
// /houses — The Four Houses: Hogwarts'ın Büyük Salonu
//
// Karanlık taş salon, tavandan sarkan dört ev sancağı, meşaleler ve mumlar,
// ortada dört armanın bulunduğu büyülü zemin ve dört evin kapısı.
// Bir kapıya tıklanınca kapı açılır ve evin ortak salonu (/houses/:id) açılır (HouseDoor).
//
// Giriş: başka bir sayfadan gelindiğinde salon sinematik biçimde ortaya çıkar (~2 sn):
//   karanlık açılır → ışık yükselir, meşaleler yanar → sancaklar sırayla açılır → kapılar belirir → zemin ışıldar.
//   Sayfa doğrudan açıldığında ya da "hareketi azalt" açıkken salon hemen görünür.
//   Zamanlamalar index.css'te: .hall[data-entrance="play"] …
// Veri yerel (houses.js) → API isteği yok, loading / error durumu yok.
// =========================================================

const ENTRANCE_MS = 2200
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Sancakların salondaki yeri: ikisi solda, ikisi sağda (kapılarla aynı sırada)
const BANNER_SIDES = ['left', 'left', 'right', 'right']

function HousesPage() {
  const [entrance, setEntrance] = useState(() => (cameFromAnotherPage() && !reducedMotion() ? 'play' : 'none'))

  // giriş bitince işaret kalkar (sonraki hover / tıklama animasyonları serbest)
  useEffect(() => {
    if (entrance !== 'play') return undefined
    const timer = setTimeout(() => setEntrance('none'), ENTRANCE_MS)
    return () => clearTimeout(timer)
  }, [entrance])

  return (
    <PageTransition>
      {/* -mt-20 pt-20: salon şeffaf navbar'ın altına kadar uzanır */}
      <section className="hall -mt-20 pt-20" data-entrance={entrance}>
        <HallScene />
        <span className="hall__dark" aria-hidden="true" />

        {houses.map((house, index) => (
          <div key={house.id} className={`hall-banner-slot hall-banner-slot--${BANNER_SIDES[index]}`} style={{ '--slot': index }}>
            <HouseBanner house={house} index={index} />
          </div>
        ))}

        <header className="hall__head">
          <p className="hall__eyebrow">The Sorting</p>
          <h1 className="hall__title">The Four Houses</h1>
          <p className="hall__lead">Four founders, four common rooms, four ways to belong. Choose a door and step inside.</p>
        </header>

        <ul className="hall__doors">
          {houses.map((house, index) => (
            <HouseDoor key={house.id} house={house} index={index} />
          ))}
        </ul>
      </section>
    </PageTransition>
  )
}

export default HousesPage
