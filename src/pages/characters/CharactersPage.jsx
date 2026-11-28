import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { endpoints } from '../../api/client'
import useFetch from '../../hooks/useFetch'
import { applyParamChanges } from '../../utils/searchParams'
import { FEATURED_CHARACTERS } from '../../data/featuredCharacters'
import PageTransition from '../../components/layout/PageTransition'
import SectionHeading from '../../components/ui/SectionHeading'
import SearchBar from '../../components/ui/SearchBar'
import SkeletonGrid from '../../components/ui/SkeletonGrid'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import HouseFilter from '../../components/characters/HouseFilter'
import GalleryPortrait from '../../components/characters/GalleryPortrait'
import CharactersIntro from '../../components/characters/CharactersIntro'

// Portre galerisi ızgarası: mobil 2, tablet 3, masaüstü 4 sütun (çerçeveler için geniş aralıklar)
const GRID_CLASSES = 'grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-4 lg:gap-x-10'

// 27 karakterin hepsi TEK istekte gelir (sayfalama yok). Adres hiç değişmediği için bir kez hesaplanır.
const GALLERY_URL = endpoints.charactersByName(FEATURED_CHARACTERS.map((entry) => entry.name))

// Arama için metni sadeleştir: küçük harf + aksanlar silinir ("née" → "nee")
const normalize = (text = '') => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// ---------- Giriş animasyonu ----------
// Characters'a BAŞKA bir sayfadan her gelişte oynar (Home, Spells, karakter detayı → Characters).
// /characters ayrı bir route olduğu için sayfa her gelişte yeniden kurulur (mount) ve karar o an verilir.
// Arama / filtre yalnızca adresin ?search=…&house=… kısmını değiştirir → sayfa yeniden kurulmaz,
// bu yüzden aynı ziyaret sırasında giriş tekrar oynamaz.

// Zamanlama (saniye). index.css'teki .hp-intro zaman çizelgesiyle aynı (telefonda 0.7 kat):
//   galleryStart → büyü dalgası ekranı kapladığı an: portreler bundan sonra belirmeye başlar
//   spread       → portreler bu süre içinde farklı anlarda gelir
//   overlay      → Harry katmanı tamamen söndüğünde sayfadan kaldırılır
const INTRO_TIMING = {
  desktop: { galleryStart: 2.25, spread: 0.9, overlay: 3.0 },
  mobile: { galleryStart: 1.55, spread: 0.6, overlay: 2.1 },
}
const PORTRAIT_REVEAL = 1.6 // bir portrenin belirmesi en fazla bu kadar sürer (perde 0.25 s + 1.3 s)

const matches = (query) => window.matchMedia(query).matches

// Her portre büyünün etkisiyle farklı anda ve hafif farklı yönden gelir.
// Rastgele değil: altın oran adımı (0.618) sırayı karıştırır ama her açılışta aynı sonucu verir.
const scatter = (i) => (i * 0.618034) % 1

function CharactersPage() {
  // Giriş oynasın mı? ("hareketi azalt" kapalıysa evet) — sayfa kurulurken bir kez karar verilir
  const [intro] = useState(() => !matches('(prefers-reduced-motion: reduce)'))
  const [timing] = useState(() => (matches('(min-width: 640px)') ? INTRO_TIMING.desktop : INTRO_TIMING.mobile))
  const [showOverlay, setShowOverlay] = useState(intro) // Harry + büyü katmanı
  const [introReady, setIntroReady] = useState(false) // Harry'nin fotoğrafı yüklendi mi? (zaman çizelgesi o an başlar)
  // sabit fonksiyon: her render'da yeniden oluşmasın (CharactersIntro'nun bekleme süresi sıfırlanmasın)
  const handleIntroReady = useCallback(() => setIntroReady(true), [])
  const [galleryReady, setGalleryReady] = useState(!intro) // büyü ekranı kapladı mı? (portreler gelebilir)
  const [introActive, setIntroActive] = useState(intro) // portreler hâlâ giriş animasyonunda mı?

  // ---------- 1) Seçimler URL'de: /characters?search=weasley&house=Gryffindor ----------
  // useSearchParams, useState gibi çalışır ama değeri adres çubuğunda saklar (tek doğru kaynak: URL).
  const [searchParams, setSearchParams] = useSearchParams()
  const searchInput = searchParams.get('search') ?? ''
  const house = searchParams.get('house') ?? ''

  // ---------- 2) Veri: PotterDB'deki gerçek kayıtlar ----------
  const { data, status, error, retry } = useFetch(GALLERY_URL)

  // API kayıtlarını bizim seçtiğimiz sıraya diz ve plakadaki kısa adı ekle.
  // useMemo: yalnızca veri gelince yeniden hesaplanır (her harf yazışında değil).
  const gallery = useMemo(() => {
    if (!data) return []
    return FEATURED_CHARACTERS.map((entry) => {
      const character = data.find((record) => record.name === entry.name)
      return character ? { ...entry, character } : null
    })
      .filter(Boolean) // API'de bulunamayan olursa atlanır
      .map((entry, position) => ({ ...entry, position })) // galerideki yeri: filtrelenince de aynı çerçeve kalır
  }, [data])

  const galleryRef = useRef(null)
  useEffect(() => {
    const list = galleryRef.current
    if (!list || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.toggleAttribute('data-idle-paused', !isIntersecting)
      }
    })

    list.querySelectorAll('[data-mist]').forEach((portrait) => observer.observe(portrait))
    return () => observer.disconnect()
  }, [gallery, house, searchInput, status])

  // ---------- 3) Arama + ev filtresi (27 kayıt tarayıcıda süzülür → anında sonuç) ----------
  // Arama hem plakadaki kısa adda hem API'deki tam adda yapılır ("Voldemort", "Ginny", "Riddle" da bulunur).
  const query = normalize(searchInput.trim())
  const visible = gallery.filter(({ character, knownAs }) => {
    if (house && character.house !== house) return false
    if (!query) return true
    return normalize(knownAs).includes(query) || normalize(character.name).includes(query)
  })

  // ---------- Giriş zamanlayıcıları ----------
  // a) zaman çizelgesi Harry'nin fotoğrafı hazır olunca başlar (CharactersIntro → onReady):
  //    katman animasyon bitince kaldırılır; büyü ekranı kapladığında portrelerin sırası gelir
  useEffect(() => {
    if (!intro || !introReady) return undefined
    const overlayTimer = window.setTimeout(() => setShowOverlay(false), timing.overlay * 1000)
    const galleryTimer = window.setTimeout(() => setGalleryReady(true), timing.galleryStart * 1000)
    return () => {
      window.clearTimeout(overlayTimer)
      window.clearTimeout(galleryTimer)
    }
  }, [intro, introReady, timing])

  // b) portreler geldikten sonra (veri de gelmişse) giriş biter →
  //    sonradan eklenen portreler (arama / filtre) hemen görünür, giriş tekrar oynamaz.
  //    Veri geç gelirse beklenmez: portreler veri geldiği anda başlar.
  useEffect(() => {
    if (!introActive || !galleryReady || status !== 'success') return undefined
    const id = window.setTimeout(() => setIntroActive(false), (timing.spread + PORTRAIT_REVEAL) * 1000)
    return () => window.clearTimeout(id)
  }, [introActive, galleryReady, status, timing])

  // Bir portrenin giriş ayarları: farklı anda (delay) ve farklı yönden (from) gelir.
  // 'waiting': veri geldi ama büyü henüz ekranı kaplamadı (görünmez bekler; fotoğraf yine de yüklenir).
  const entranceFor = (i) => {
    if (!introActive) return { entrance: 'none', delay: 0, from: null }
    const angle = scatter(i + 7) * Math.PI * 2
    return {
      entrance: galleryReady ? 'intro' : 'waiting',
      delay: +(scatter(i) * timing.spread).toFixed(2),
      from: { x: Math.round(Math.cos(angle) * 42), y: Math.round(Math.sin(angle) * 42), r: ((i % 5) - 2) * 2 },
    }
  }

  // ---------- 4) URL'yi güncelleme ----------
  // Boş değerler URL'den silinir (ortak yardımcı: utils/searchParams.js).
  // Eski sayfalı adreslerden kalan "page" parametresi de temizlenir.
  const updateParams = (changes, options) => {
    setSearchParams((current) => applyParamChanges(current, { ...changes, page: null }), options)
  }
  const handleSearchChange = (value) => updateParams({ search: value }, { replace: true })
  const handleHouseChange = (value) => updateParams({ house: value })
  const clearFilters = () => setSearchParams({})

  // ---------- 5) Görünüm ----------
  return (
    <>
      {/* Harry'nin büyüsü: PageTransition'ın DIŞINDA (onun kayması fixed katmanı kaydırmasın) */}
      {showOverlay && <CharactersIntro ready={introReady} onReady={handleIntroReady} />}

      <PageTransition>
        {/* data-intro: giriş sürerken başlık, filtreler ve sayaç da animasyona katılır (index.css → .ch-*) */}
        <section className="characters-page mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6" data-intro={introActive ? 'on' : undefined}>
          <div className="ch-head">
            <SectionHeading as="h1" eyebrow="The Portrait Gallery" title="Characters">
              Witches, wizards, ghosts and creatures — every face that has ever wandered the castle&apos;s corridors.
            </SectionHeading>
          </div>

          {/* Arama + filtre */}
          <div className="ch-filters flex flex-col items-center gap-5">
            <SearchBar
              value={searchInput}
              onChange={handleSearchChange}
              label="Search characters by name"
              placeholder="Search by name… try “Granger”"
            />
            <HouseFilter value={house} onChange={handleHouseChange} />
          </div>

          {/* Sonuçlar: status değerine göre farklı görünüm (koşullu render) */}
          <div className="mt-12">
            {status === 'loading' && <SkeletonGrid count={8} className={GRID_CLASSES} message="Summoning portraits from the archives…" />}

            {(status === 'error' || status === 'not-found') && <ErrorState message={error} onRetry={retry} />}

            {status === 'success' && visible.length === 0 && (
              <EmptyState
                title="No Portraits Found"
                message={
                  query
                    ? `No one named “${searchInput.trim()}” hangs in this gallery${house ? ` among ${house}` : ''}.`
                    : 'No portraits match these filters.'
                }
                actionLabel="Clear Filters"
                onAction={clearFilters}
              />
            )}

            {status === 'success' && visible.length > 0 && (
              <>
                <p className="ch-count mb-10 text-center text-sm text-mist" aria-live="polite">
                  <span className="text-gold-light">{visible.length}</span>
                  {visible.length < gallery.length && ` of ${gallery.length}`}{' '}
                  {visible.length === 1 ? 'portrait' : 'portraits'} in the gallery
                </p>

                <ul ref={galleryRef} className={`portrait-gallery ${GRID_CLASSES}`}>
                  {visible.map(({ character, knownAs, focus, frame, position }, i) => (
                    <GalleryPortrait
                      key={character.id}
                      {...entranceFor(i)}
                      character={character}
                      knownAs={knownAs}
                      focus={focus}
                      frame={frame}
                      index={position}
                    />
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      </PageTransition>
    </>
  )
}

export default CharactersPage
