import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { endpoints } from '../../api/client'
import useFetch from '../../hooks/useFetch'
import { findHouse } from '../../data/houses'
import PageTransition from '../../components/layout/PageTransition'
import Ornament from '../../components/ui/Ornament'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import PortraitPlaceholder from '../../components/characters/PortraitPlaceholder'
import FrameOrnaments, { HouseCrestDiamond, PortraitSparks } from '../../components/characters/FrameOrnaments'
import FavoriteButton from '../../components/ui/FavoriteButton'

const ease = [0.22, 1, 0.36, 1]
const container = { hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.35 } } }
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } }

// Uzun takma ad listelerinde ilk kaç tanesi gösterilsin
const ALIAS_LIMIT = 5

// Mühürlerin içindeki küçük simgeler (24 × 24, yalnızca çizgi). Ev mührü bunun yerine elmas armayı kullanır.
const SEAL_ICONS = {
  species: 'M12 4a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M5 20c0-4 3.2-6.5 7-6.5s7 2.5 7 6.5', // insan silueti
  blood: 'M12 3c3 4.5 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 3-6.5 6-11z', // damla
  patronus: 'M12 2.5l2 6.5 6.5 3-6.5 3-2 6.5-2-6.5-6.5-3 6.5-3z', // ışık yıldızı
}

// =========================================================
// Sayfa: /characters/:slug
// =========================================================
function CharacterDetailPage() {
  // useParams: route'taki ":slug" kısmını okur → /characters/harry-potter → slug = "harry-potter"
  const { slug } = useParams()

  // Karttan gelinmişse liste adresi state'te gelir (filtreler dahil); doğrudan açıldıysa /characters
  const location = useLocation()
  const navigate = useNavigate()
  const backTo = location.state?.from ?? '/characters'

  const { data: character, status, error, retry } = useFetch(endpoints.character(slug))

  // Tarayıcı sekmesinde karakterin adını göster; sayfadan çıkınca eski başlığa dön
  useEffect(() => {
    if (status !== 'success') return
    const previousTitle = document.title
    document.title = `${character.name} · Hogwarts – The Living Castle`
    return () => {
      document.title = previousTitle
    }
  }, [status, character])

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6">
        <Link
          to={backTo}
          className="group relative z-10 inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.25em] text-mist transition-colors hover:text-gold-light"
        >
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
          {/* nereden gelindiyse oraya dönülür → etiket de ona göre */}
          {backTo.startsWith('/houses')
            ? 'Back to the House'
            : backTo.startsWith('/favorites')
              ? 'Back to Favorites'
              : 'Back to the Gallery'}
        </Link>

        {status === 'loading' && <DetailSkeleton />}

        {status === 'not-found' && (
          <div className="mt-12">
            <EmptyState
              title="Portrait Not Found"
              message="No witch or wizard by this name rests in the castle archives."
              actionLabel="Return to the Gallery"
              onAction={() => navigate(backTo)}
            />
          </div>
        )}

        {status === 'error' && (
          <div className="mt-12">
            <ErrorState message={error} onRetry={retry} />
          </div>
        )}

        {/* key={slug}: başka karaktere geçilirse iç state (görsel hatası, "tümünü göster") sıfırlanır */}
        {status === 'success' && <CharacterChamber key={slug} character={character} />}
      </div>
    </PageTransition>
  )
}

// =========================================================
// The Enchanted Character Chamber — karakterin büyülü odası (veri geldikten sonra)
//
//   1) Portre     → galerideki büyülü çerçevenin büyük hâli (evin metali, elmas arması, aurası)
//   2) Kimlik     → büyük ad, unvan şeritleri, mühürler (ev, tür, kan, patronus), favori, takma adlar
//   3) Dosya      → "Character Dossier": her bilgi grubu kendi görünümünde (defter, büyü paneli, kartlar…)
//
// Görünüm index.css → "CHARACTER DETAIL — THE ENCHANTED CHARACTER CHAMBER".
// Evin renkleri CSS değişkeni olarak verilir (--house, --house-glow, --house-light) → tüm oda evin renginde.
// API'de değeri olmayan bilgi gösterilmez; hiç bilgisi kalmayan bölüm de başlığıyla birlikte gizlenir.
// =========================================================
function CharacterChamber({ character }) {
  const [imageFailed, setImageFailed] = useState(false)
  const [showAllAliases, setShowAllAliases] = useState(false)

  const house = findHouse(character.house)
  const showImage = character.image && !imageFailed
  const houseVars = house
    ? { '--house': house.colors.primary, '--house-glow': house.colors.glow, '--house-light': house.colors.highlight }
    : {}

  // Kimlikteki mühürler — yalnızca değeri olanlar
  const seals = [
    { id: 'house', label: 'House', value: character.house },
    { id: 'species', label: 'Species', value: character.species },
    { id: 'blood', label: 'Blood', value: character.blood_status },
    { id: 'patronus', label: 'Patronus', value: character.patronus },
  ].filter((seal) => seal.value)

  // Character Dossier: her bölümün kendi türü (kind) → kendi görünümü.
  // Boş değerler ayıklanır, hiç değeri kalmayan bölüm gösterilmez → API'de olmayan bilgi ekrana gelmez.
  const keepFilled = (facts) => facts.filter(([, value]) => value)
  const keepLists = (groups) => groups.filter(([, items]) => items?.length > 0)
  const dossier = [
    {
      kind: 'record',
      title: 'Personal Record',
      facts: keepFilled([
        ['Born', character.born],
        ['Died', character.died],
        ['Gender', character.gender],
        ['Species', character.species],
        ['Blood status', character.blood_status],
        ['Nationality', character.nationality],
        ['Marital status', character.marital_status],
      ]),
    },
    {
      kind: 'magic',
      title: 'Magical Profile',
      facts: keepFilled([
        ['House', character.house],
        ['Patronus', character.patronus],
        ['Animagus', character.animagus],
        ['Boggart', character.boggart],
      ]),
    },
    {
      kind: 'appearance',
      title: 'Physical Description',
      facts: keepFilled([
        ['Height', character.height],
        ['Weight', character.weight],
        ['Eyes', character.eye_color],
        ['Hair', character.hair_color],
        ['Skin', character.skin_color],
      ]),
    },
    {
      kind: 'relations',
      title: 'Family & Relations',
      groups: keepLists([
        ['Family', character.family_members],
        ['Romances', character.romances],
      ]),
    },
    { kind: 'wands', title: 'Wands', groups: keepLists([['Wands', character.wands]]) },
    { kind: 'jobs', title: 'Occupations', groups: keepLists([['Occupations', character.jobs]]) },
  ].filter((section) => (section.facts ?? section.groups).length > 0)

  const aliases = character.alias_names ?? []
  const visibleAliases = showAllAliases ? aliases : aliases.slice(0, ALIAS_LIMIT)

  return (
    <div className="chamber" data-house={house ? house.id : 'none'} style={houseVars}>
      {/* odanın arka planı: evin renginde ışık, taş kemer ve süzülen toz zerreleri (yalnızca süs) */}
      <div className="chamber-backdrop" aria-hidden="true">
        <span className="chamber-backdrop__arch" />
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} style={{ '--i': i, '--top': `${20 + ((i * 37) % 60)}%` }} />
        ))}
      </div>

      {/* ---------- 1–2) Portre + kimlik ---------- */}
      <section className="mt-10 grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {/* Portre: galerideki büyülü çerçevenin aynısı (aynı CSS sınıfları), yalnızca büyük ve eğik değil.
            data-entrance="intro" → sayfa açılırken ışık perdesi süpürülür ve çerçevede ışık bir tur atar. */}
        {/* telefonda biraz daha dar → ad ilk ekranda görünmeye başlar */}
        <div className="mx-auto w-full max-w-76 sm:max-w-sm">
          <div
            className="gallery-portrait chamber-portrait"
            data-frame="arch"
            data-depth="2"
            data-fx="rise"
            data-house={house ? house.id : 'none'}
            data-revealed="true"
            data-entrance="intro"
            style={{ '--tilt': '0deg', '--delay': '0.1s', '--from-y': '22px', ...houseVars }}
          >
            <div className="gp-body">
              <span className="gp-aura" aria-hidden="true" />
              <div className="gp-frame">
                <div className="gp-canvas">
                  {showImage ? (
                    <img
                      src={character.image}
                      alt={character.name}
                      // Fandom, Referer görünce yalnızca 200 px'lik küçük kopya gönderiyor →
                      // no-referrer ile asıl boyuttaki (net) fotoğraf gelir
                      referrerPolicy="no-referrer"
                      onError={() => setImageFailed(true)}
                      className="gp-photo"
                    />
                  ) : (
                    <PortraitPlaceholder character={character} />
                  )}
                  <span className="gp-varnish" aria-hidden="true" />
                  <span className="gp-veil" aria-hidden="true" />
                </div>
                <FrameOrnaments house={house} />
              </div>
              <PortraitSparks />
            </div>
            {/* çerçevenin altındaki pirinç plaka */}
            <p className="gp-caption">
              <span className="gp-plaque">
                <span>{house ? house.name : 'Hogwarts Archives'}</span>
              </span>
            </p>
          </div>
        </div>

        {/* Kimlik */}
        <motion.div variants={container} initial="hidden" animate="show" className="text-center lg:text-left">
          <motion.p variants={item} className="chamber-eyebrow">
            From the Castle Archives
          </motion.p>

          <motion.h1 variants={item} className="chamber-name text-gilded">
            {character.name}
          </motion.h1>

          {/* unvanlar: kurdele şeritleri */}
          {character.titles?.length > 0 && (
            <motion.ul variants={item} className="chamber-titles" aria-label="Titles">
              {character.titles.map((title, index) => (
                <li key={`${index}-${title}`}>{title}</li>
              ))}
            </motion.ul>
          )}

          <motion.div variants={item}>
            <Ornament className="my-6 lg:justify-start" />
          </motion.div>

          {/* mühürler: evin renginde mum mühür + etiket + değer */}
          {seals.length > 0 && (
            <motion.ul variants={item} className="chamber-seals">
              {seals.map((seal) => (
                <li key={seal.id} className="seal" data-seal={seal.id}>
                  <span className="seal__wax" aria-hidden="true">
                    {seal.id === 'house' && house ? (
                      <HouseCrestDiamond houseId={house.id} className="seal__crest" />
                    ) : (
                      <svg viewBox="0 0 24 24" className="seal__icon">
                        <path d={SEAL_ICONS[seal.id] ?? SEAL_ICONS.patronus} />
                      </svg>
                    )}
                  </span>
                  <span className="seal__text">
                    <span className="seal__label">{seal.label}</span>
                    <span className="seal__value">{seal.value}</span>
                  </span>
                </li>
              ))}
            </motion.ul>
          )}

          <motion.div variants={item} className="mt-8">
            <FavoriteButton type="character" item={character} withLabel />
          </motion.div>

          {aliases.length > 0 && (
            <motion.div variants={item} className="chamber-aliases">
              <h2 className="chamber-label">Also Known As</h2>
              <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5 italic text-parchment/80 lg:justify-start">
                {visibleAliases.map((alias, index) => (
                  <li key={`${index}-${alias}`}>“{alias}”</li>
                ))}
              </ul>
              {aliases.length > ALIAS_LIMIT && (
                <button
                  type="button"
                  onClick={() => setShowAllAliases(!showAllAliases)}
                  className="mt-3 font-display text-[0.65rem] uppercase tracking-[0.25em] text-gold transition-colors hover:text-gold-light"
                >
                  {showAllAliases ? 'Show fewer' : `Show all ${aliases.length}`}
                </button>
              )}
            </motion.div>
          )}

          {character.wiki && (
            <motion.p variants={item} className="mt-8">
              <a
                href={character.wiki}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-mist underline decoration-gold/40 underline-offset-4 transition-colors hover:text-gold-light"
              >
                Read the full entry on the Harry Potter Wiki ↗
              </a>
            </motion.p>
          )}
        </motion.div>
      </section>

      {/* ---------- 3) Character Dossier ---------- */}
      {dossier.length > 0 && (
        <section className="mt-24" aria-labelledby="dossier-title">
          <div className="text-center">
            <p className="chamber-eyebrow">Sealed by the Archivist</p>
            <h2 id="dossier-title" className="mt-3 text-3xl font-bold text-gilded sm:text-4xl">
              Character Dossier
            </h2>
            <Ornament className="mt-5" />
          </div>

          <div className="dossier-grid mt-12">
            {dossier.map((section, index) => (
              <DossierPanel key={section.kind} section={section} index={index} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

// Dosyanın bir bölümü: başlık + bölümün türüne göre içerik. Ekrana girince belirir.
function DossierPanel({ section, index }) {
  const { kind, title, facts, groups } = section

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: (index % 2) * 0.08, ease }}
      className="dossier-panel"
      data-kind={kind}
    >
      <h2 className="dossier-panel__title">
        <span className="dossier-panel__seal" aria-hidden="true" />
        {title}
      </h2>

      {/* kişisel kayıt: defter satırları (etiket — değer) */}
      {kind === 'record' && (
        <dl className="dossier-ledger">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* büyü profili: evin ışığında parlayan büyük girdiler */}
      {kind === 'magic' && (
        <dl className="dossier-arcana">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* fiziksel özellikler: küçük ölçü kartları */}
      {kind === 'appearance' && (
        <dl className="dossier-traits">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* aile ve ilişkiler: soy ağacı gibi dikey çizgiye bağlı düğümler (alt başlık yalnızca birden çok grup varsa) */}
      {kind === 'relations' &&
        groups.map(([label, items]) => (
          <div key={label} className="dossier-tree">
            {groups.length > 1 && <h3 className="chamber-label">{label}</h3>}
            <ul>
              {items.map((entry, entryIndex) => (
                <li key={`${entryIndex}-${entry}`}>{entry}</li>
              ))}
            </ul>
          </div>
        ))}

      {/* asalar ve meslekler: simgeli liste */}
      {(kind === 'wands' || kind === 'jobs') && (
        <ul className="dossier-list">
          {groups[0][1].map((entry, entryIndex) => (
            <li key={`${entryIndex}-${entry}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {kind === 'wands' ? <path d="M4 20 17 7M17 7l1.5-3.5M17 7l3.5-1.5M17 7l1.6 1.6" /> : <path d="M5 8h14v11H5zM9 8V5h6v3M5 13h14" />}
              </svg>
              <span>{entry}</span>
            </li>
          ))}
        </ul>
      )}
    </motion.section>
  )
}

// Yüklenirken gösterilen iskelet (gerçek yerleşimle aynı ölçülerde)
function DetailSkeleton() {
  const bar = 'rounded bg-walnut/60 motion-safe:animate-pulse'
  return (
    <div role="status" className="mt-10 grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <span className="sr-only">Opening the archives…</span>
      <div className={`mx-auto aspect-[3/4] w-full max-w-sm rounded-t-full ${bar}`} />
      <div className="flex flex-col items-center gap-4 lg:items-start">
        <div className={`h-3 w-40 ${bar}`} />
        <div className={`h-12 w-3/4 ${bar}`} />
        <div className={`h-4 w-1/2 ${bar}`} />
        <div className="mt-6 flex gap-2">
          <div className={`h-8 w-28 rounded-full ${bar}`} />
          <div className={`h-8 w-24 rounded-full ${bar}`} />
          <div className={`h-8 w-28 rounded-full ${bar}`} />
        </div>
      </div>
    </div>
  )
}

export default CharacterDetailPage
