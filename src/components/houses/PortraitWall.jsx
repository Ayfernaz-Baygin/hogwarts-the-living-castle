import { endpoints } from '../../api/client'
import useFetch from '../../hooks/useFetch'
import { houseStyle } from '../../data/houses'
import { HOUSE_PORTRAITS, houseCrestImage } from '../../data/housePortraits'
import GalleryPortrait from '../characters/GalleryPortrait'
import SkeletonGrid from '../ui/SkeletonGrid'
import ErrorState from '../ui/ErrorState'

// =========================================================
// PortraitWall — ortak salonun duvarında asılı portreler: evin tanınmış üyeleri (8–12 kişi)
//
// Kimlerin asılacağı data/housePortraits.js'te yazılı; kayıtlar PotterDB'den tek istekte gelir.
// Üyelik API ile yeniden doğrulanır: API'de evi bu ev olmayan kayıt duvara asılmaz.
// Görsel yerel dosyadır (public/images/houses/portraits) → dış bağlantıya bağımlı değil.
// Portreler Characters sayfasındakiyle aynı bileşen (GalleryPortrait):
//   tıklayınca Character Detail açılır, favori kalbi aynı şekilde çalışır.
// Duvarın dokusu her evde farklı (index.css → "HOUSES — COMMON ROOMS" → portre duvarı).
// =========================================================

const GRID_CLASSES = 'room-wall__grid grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-4 lg:gap-x-10'

// onRetry: (isteğe bağlı) "Try Again"e basılınca sayfanın diğer isteği de yenilensin (üye sayısı)
function PortraitWall({ house, onRetry }) {
  const picks = HOUSE_PORTRAITS[house.id] ?? []
  const { data, status, error, retry } = useFetch(picks.length > 0 ? endpoints.charactersByName(picks.map((pick) => pick.name)) : null)

  // API kaydı + yerel görsel. Sıra, dosyadaki sıradır.
  const portraits =
    status === 'success'
      ? picks
          .map((pick) => ({
            pick,
            character: data.find((character) => character.name === pick.name),
          }))
          .filter(({ character }) => character && character.house === house.name)
      : []

  return (
    <section className="room-wall" data-house={house.id} style={houseStyle(house)} aria-labelledby="room-wall-title">
      <div className="room-wall__inner mx-auto max-w-6xl px-4 sm:px-6">
        <header className="room-wall__header">
          <p className="room-wall__eyebrow">On the Common Room Walls</p>
          <h2 id="room-wall-title" className="room-wall__title">
            Portraits of {house.name}
          </h2>
          <p className="room-wall__lead">Well-known members of the house, as the castle archives record them. Step closer to a portrait to read its story.</p>
        </header>

        {status === 'loading' && <SkeletonGrid count={8} className={GRID_CLASSES} message={`Hanging the ${house.name} portraits…`} />}

        {(status === 'error' || status === 'not-found') && (
          <ErrorState
            message={error}
            onRetry={() => {
              retry()
              onRetry?.()
            }}
          />
        )}

        {status === 'success' && (
          <ul className={GRID_CLASSES}>
            {portraits.map(({ pick, character }, index) => (
              <GalleryPortrait
                key={character.id}
                // görsel yerel dosyadan; geri kalan her şey (ad, ev, slug, favori kaydı) API'den
                character={{ ...character, image: pick.image }}
                knownAs={pick.knownAs}
                focus={pick.focus}
                index={index}
                // çerçevenin tepesinde evin gerçek arması
                crestImage={houseCrestImage(house.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default PortraitWall
