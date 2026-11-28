import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { findHouse } from '../../data/houses'
import PortraitPlaceholder from './PortraitPlaceholder'
import FrameOrnaments, { PortraitSparks } from './FrameOrnaments'
import FavoriteButton from '../ui/FavoriteButton'

// =========================================================
// GalleryPortrait — Characters sayfasındaki büyülü portre (Enchanted Portrait Gallery)
//
// Eski Hogwarts portre galerileri gibi: oymalı altın çerçeve, ev renginde ince iç şerit,
// tepede ev renginde bir taş ve altta pirinç isim plakası.
// Tüm efektler CSS'te (index.css → "CHARACTERS — ENCHANTED PORTRAIT GALLERY").
//
// props:
//   character → PotterDB kaydı (düzleştirilmiş: { id, slug, name, image, house, species, … })
//   knownAs   → plakada yazan kısa ad ("Ron Weasley")
//   focus     → fotoğrafın ortada kalacak kısmı (object-position), isteğe bağlı
//   frame     → çerçeve şekli ('rect' | 'arch' | 'oval'), isteğe bağlı — verilmezse sıraya göre
//   index     → galerideki sıra: çerçeve şekli, eğim, derinlik ve efekt türü buna göre seçilir
//   entrance  → 'intro': sayfanın ilk açılışında büyünün etkisiyle belirir (delay saniye sonra, from yönünden)
//               'waiting': giriş sürüyor, sırası henüz gelmedi (gizli bekler; fotoğraf yine de yüklenir)
//               'none' : hemen görünür (sonraki ziyaretler, arama / filtre, "hareketi azalt")
//   from      → giriş yönü { x, y, r }: px kayma ve derece dönme (her portre biraz farklı yönden gelir)
//   crestImage→ (isteğe bağlı) çerçevenin tepesinde elmas yerine evin gerçek arma görseli
// =========================================================

// Her portre biraz farklı dursun diye sırayla seçilen değerler (rastgele değil → her açılışta aynı)
const FRAMES = ['rect', 'arch', 'oval'] // çerçeve şekli
const TILTS = [-1.6, 1.2, -0.7, 1.7, -1.1, 0.6, -1.9, 0.9, -0.4] // duvarda hafif eğik asılı (derece)
const DEPTHS = [1, 0, 2, 1, 2, 0, 1, 2, 0] // 0 = duvara yakın, 2 = öne çıkmış (gölge + boyut)
const EFFECTS = ['rise', 'twinkle', 'burst'] // üzerine gelince çıkan parçacıkların hareketi

function GalleryPortrait({ character, knownAs, focus, frame, index, entrance = 'none', delay = 0, from = null, crestImage }) {
  // Görsel adresi bozuk çıkarsa özgün portreye (PortraitPlaceholder) geçmek için
  const [imageFailed, setImageFailed] = useState(false)
  const location = useLocation()

  const house = findHouse(character.house)
  const title = knownAs || character.name
  const showImage = character.image && !imageFailed

  // Ev renkleri çerçeveye CSS değişkeni olarak geçer (evi bilinmiyorsa altın tonları kalır)
  const style = {
    '--tilt': `${TILTS[index % TILTS.length]}deg`,
    '--delay': `${delay}s`, // giriş animasyonunda bu portrenin sırası (CharactersPage hesaplar)
    ...(from && { '--from-x': `${from.x}px`, '--from-y': `${from.y}px`, '--from-r': `${from.r}deg` }),
    ...(house && { '--house': house.colors.primary, '--house-glow': house.colors.glow, '--house-light': house.colors.highlight }),
  }

  return (
    <li
      className="gallery-portrait"
      data-frame={frame ?? FRAMES[index % FRAMES.length]}
      data-depth={DEPTHS[index % DEPTHS.length]}
      data-fx={EFFECTS[Math.floor(index / 3) % EFFECTS.length]}
      data-mist={index % 3 === 2 ? 'true' : undefined}
      data-house={house ? house.id : 'none'}
      data-revealed="true"
      data-entrance={entrance}
      style={style}
    >
      {/* .gp-body eğik durur, üzerine gelince düzelip yaklaşır. li yerinde kalır → hover alanı titremez. */}
      <div className="gp-body">
        <span className="gp-aura" aria-hidden="true" />

        <Link
          to={`/characters/${character.slug ?? character.id}`}
          state={{ from: location.pathname + location.search }}
          className="gp-link"
        >
          <article>
            <div className="gp-frame">
              <div className="gp-canvas" style={focus ? { '--focus': focus } : undefined}>
                {showImage ? (
                  <img
                    src={character.image}
                    alt={`Portrait of ${title}`}
                    loading={index < 8 ? 'eager' : 'lazy'}
                    // Fandom, başka bir siteden istendiğini görünce (Referer) yalnızca 200 px'lik küçük
                    // bir kopya gönderiyor → portreler bulanık. no-referrer ile asıl boyuttaki fotoğraf gelir.
                    referrerPolicy="no-referrer"
                    decoding="async"
                    onError={() => setImageFailed(true)}
                    className="gp-photo"
                  />
                ) : (
                  <PortraitPlaceholder character={character} />
                )}
                <span className="gp-varnish" aria-hidden="true" />
                <span className="gp-mist" aria-hidden="true" />
                <span className="gp-veil" aria-hidden="true" />
              </div>

              {/* çerçevenin süsleri: dolaşan ışık, tepede elmas ev arması, köşe oymaları (FrameOrnaments.jsx) */}
              <FrameOrnaments house={house} crestImage={crestImage} />
            </div>

            <div className="gp-caption">
              <h3 className="gp-plaque">
                <span>{title}</span>
              </h3>
              {/* API'deki tam ad, plakadaki addan farklıysa (örn. "Tom Marvolo Riddle") */}
              {title !== character.name && <p className="gp-fullname">{character.name}</p>}
              <p className="gp-meta">
                {character.house && (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full bg-linear-to-br ${house ? house.gradient : 'from-mist to-umber'}`}
                      aria-hidden="true"
                    />
                    {character.house}
                  </span>
                )}
                {character.house && character.species && <span className="text-gold/50" aria-hidden="true">✦</span>}
                {character.species && <span>{character.species}</span>}
              </p>
            </div>
          </article>
        </Link>

        {/* altın parçacıklar ve kıvılcımlar (yalnızca süs, tıklamayı engellemez) */}
        <PortraitSparks />

        {/* Favori butonu Link'in DIŞINDA (link içine buton konmaz); tüm efektlerin üstünde durur */}
        <FavoriteButton type="character" item={character} className="gp-favorite absolute right-1 top-1" />
      </div>
    </li>
  )
}

export default GalleryPortrait
