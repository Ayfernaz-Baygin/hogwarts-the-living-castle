import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { endpoints, PAGE_SIZE } from '../../api/client'
import useFetch from '../../hooks/useFetch'
import { applyParamChanges } from '../../utils/searchParams'
import useDebounce from '../../hooks/useDebounce'
import { POTION_DIFFICULTIES } from '../../data/potions'
import PageTransition from '../../components/layout/PageTransition'
import SearchBar from '../../components/ui/SearchBar'
import FilterChips from '../../components/ui/FilterChips'
import Pagination from '../../components/ui/Pagination'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import PotionAtelier, { PotionNotes } from '../../components/potions/PotionAtelier'
import { cameFromAnotherPage } from '../../utils/navigation'

// Arama alanı seçenekleri
const SEARCH_MODES = [
  { value: 'name', label: 'Name' },
  { value: 'effect', label: 'Effect' },
]

// Zorluk filtresi: "All Potions" + doğrulanmış seviyeler (data/potions.js → API'deki gerçek değerler)
const DIFFICULTY_OPTIONS = [{ value: '', label: 'All Potions' }, ...POTION_DIFFICULTIES]

// İksir değişim animasyonunun iki yarısı (ms): duman yükselir → (iksir değişir) → duman dağılır
const RISE_MS = 550
const CLEAR_MS = 650
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
// Açılış ritüelinin toplam süresi (ms) — sahnelerin zamanlaması index.css'te ("ALCHEMIST'S AWAKENING")
const AWAKENING_MS = 2900

// Simya laboratuvarındaki mumlar (yalnızca süs): x konum %, ölçek
const CANDLES = [
  { x: 6, scale: 0.9 },
  { x: 11, scale: 0.7 },
  { x: 89, scale: 0.8 },
  { x: 94, scale: 1 },
]

// =========================================================
// Potions sayfası — The Enchanted Potion Atelier
// Kart yok: ekranın ortasında tek bir büyük iksir şişesi (PotionAtelier.jsx).
// Şişeye tıklayınca duman şişeyi örter, sıradaki iksir ortaya çıkar.
// URL ve veri davranışı aynı kaldı: ?search, ?by, ?difficulty, ?page (API sayfası, 24 iksir).
// =========================================================
function PotionsPage() {
  // ---------- 1) Seçimler URL'de: /potions?search=sleep&by=effect&difficulty=Advanced&page=2 ----------
  const [searchParams, setSearchParams] = useSearchParams()

  const searchInput = searchParams.get('search') ?? ''
  const searchBy = searchParams.get('by') === 'effect' ? 'effect' : 'name' // varsayılan: isim
  const difficulty = searchParams.get('difficulty') ?? ''
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const search = useDebounce(searchInput.trim(), 400)

  // ---------- 2) Veri ----------
  const { data: potions, pagination, status, error, retry } = useFetch(
    endpoints.potions({ page, search, searchBy, difficulty }),
  )
  const hasPotions = status === 'success' && potions.length > 0

  // ---------- 3) Şişede hangi iksir var? ----------
  // Bir API sayfasındaki (24 iksir) sıra burada saklanır. "key" o anki sorguyu tanımlar:
  // arama / zorluk / sayfa değişince key değişir → şişe o listenin ilk iksiriyle başlar.
  // Önceki API sayfasına geri dönülürken 'last' → o sayfanın son iksiri.
  const keyFor = (pageNumber) => `${search}|${searchBy}|${difficulty}|${pageNumber}`
  const [position, setPosition] = useState({ key: keyFor(page), index: 0 })
  const rawIndex = position.key === keyFor(page) ? position.index : 0
  const index = hasPotions ? (rawIndex === 'last' ? potions.length - 1 : Math.min(rawIndex, potions.length - 1)) : 0
  const potion = hasPotions ? potions[index] : null

  // ---------- 4a) Açılış ritüeli (The Alchemist's Awakening) ----------
  // Yalnızca başka bir sayfadan Potions'a gelince oynar (sayfa ilk açılışta / yenilenince oynamaz).
  // Sayfa her açıldığında bir kez: arama, filtre ve şişe değiştirme sayfayı yeniden kurmaz → tekrar oynamaz.
  // 'waiting' → ilk veri gelene kadar karanlık laboratuvar bekler (şişe, etiket ve sıvı henüz yok)
  // 'playing' → ritüel tam zaman çizelgesiyle oynar; false → bitti / hiç oynamadı
  const [awakening, setAwakening] = useState(() => (cameFromAnotherPage() && !reducedMotion() ? 'waiting' : false))
  if (awakening === 'waiting' && status !== 'loading') setAwakening('playing') // veri geldi (ya da hata / sonuç yok)
  useEffect(() => {
    if (awakening !== 'playing') return
    const timer = setTimeout(() => setAwakening(false), AWAKENING_MS)
    return () => clearTimeout(timer)
  }, [awakening])

  // ---------- 4b) İksir değiştirme animasyonu: null → 'rise' → 'veil' → 'clear' → null ----------
  const [phase, setPhase] = useState(null)

  // action: iksiri değiştiren iş; duman şişeyi tamamen örttüğünde çalışır
  const brew = (action) => {
    if (phase || awakening) return // animasyon / açılış sürerken tıklamalar iksir değiştirmez
    if (reducedMotion()) {
      action()
      return
    }
    setPhase('rise')
    setTimeout(() => {
      action()
      setPhase('veil')
    }, RISE_MS)
  }
  // duman örterken veri hazırsa (başka bir API sayfası gerekiyorsa yüklenmesini bekler) dağıl
  useEffect(() => {
    if (phase !== 'veil' || status === 'loading') return
    const timer = setTimeout(() => setPhase('clear'), 60)
    return () => clearTimeout(timer)
  }, [phase, status])
  useEffect(() => {
    if (phase !== 'clear') return
    const timer = setTimeout(() => setPhase(null), CLEAR_MS)
    return () => clearTimeout(timer)
  }, [phase])

  // ---------- 5) URL'yi güncelleme (ortak yardımcı: utils/searchParams.js) ----------
  const updateParams = (changes, { replace = false } = {}) => {
    setSearchParams((current) => applyParamChanges(current, changes), { replace })
  }

  // Arama, arama alanı ya da zorluk değişince sayfa 1'e dön
  const handleSearchChange = (value) => updateParams({ search: value, page: null }, { replace: true })
  const handleSearchByChange = (value) => updateParams({ by: value === 'name' ? null : value, page: null })
  // zorluk seçilince şişe dumanla o seviyenin ilk iksirine geçer
  const handleDifficultyChange = (value) => brew(() => updateParams({ difficulty: value, page: null }))

  const goToPage = (newPage, start = 0) => {
    setPosition({ key: keyFor(newPage), index: start })
    updateParams({ page: newPage > 1 ? newPage : null })
  }
  const handlePageChange = (newPage) => brew(() => goToPage(newPage))

  // sıradaki iksir: aynı API sayfasında bir sonraki; sayfa bitince sonraki sayfa; en sonda başa döner
  const nextPotion = () =>
    brew(() => {
      if (index < potions.length - 1) setPosition({ key: keyFor(page), index: index + 1 })
      else goToPage(page < pagination.last ? page + 1 : 1)
    })
  const previousPotion = () =>
    brew(() => {
      if (index > 0) setPosition({ key: keyFor(page), index: index - 1 })
      else if (pagination.last === 1) setPosition({ key: keyFor(page), index: potions.length - 1 })
      else goToPage(page > 1 ? page - 1 : pagination.last, 'last')
    })

  const clearFilters = () => setSearchParams({})

  // Seçili zorluğun ekranda görünen adı ("Ordinary Wizarding Level" → "O.W.L. Level")
  const difficultyLabel = POTION_DIFFICULTIES.find((option) => option.value === difficulty)?.label ?? difficulty

  // Sonuç yoksa: diğer arama alanını öner (örn. "sleep" isimde 2, effect'te 4 sonuç)
  const otherMode = searchBy === 'name' ? 'effect' : 'name'
  const emptyMessage = search
    ? `No potion ${searchBy === 'name' ? 'named' : 'with an effect matching'} “${search}”${
        difficulty ? ` at ${difficultyLabel} difficulty` : ''
      }. Try searching by ${otherMode} instead.`
    : 'This shelf of the potions cabinet is empty.'

  // Şişe boşken altında gösterilen durum
  let stateMessage = null
  if (status === 'loading') {
    stateMessage = (
      <p role="status" aria-live="polite" className="pa-brewing">
        Unstoppering the potion bottles…
      </p>
    )
  } else if (status === 'error' || status === 'not-found') {
    stateMessage = <ErrorState message={error} onRetry={retry} />
  } else if (status === 'success' && potions.length === 0) {
    stateMessage = (
      <EmptyState
        title="No Potions Found"
        message={emptyMessage}
        actionLabel={search ? `Search by ${otherMode}` : 'Clear Filters'}
        onAction={search ? () => handleSearchByChange(otherMode) : clearFilters}
      />
    )
  }

  const positionLabel = hasPotions
    ? `Potion ${(pagination.current - 1) * PAGE_SIZE + index + 1} of ${pagination.records.toLocaleString('en-US')}`
    : ''

  // ---------- 6) Görünüm ----------
  return (
    <PageTransition>
      <section className="atelier" data-awakening={awakening || undefined}>
        {/* simya laboratuvarı: raflar, mumlar, duman (yalnızca süs) */}
        <div className="pa-lab" aria-hidden="true">
          <span className="pa-lab__shelf pa-lab__shelf--top" />
          <span className="pa-lab__shelf pa-lab__shelf--low" />
          <span className="pa-lab__mist" />
          {/* --i: açılışta mumların sırayla yanma sırası */}
          {CANDLES.map((candle, i) => (
            <span key={candle.x} className="pa-lab__candle" style={{ left: `${candle.x}%`, '--scale': candle.scale, '--i': i }}>
              <span className="candle-flame" />
              <span className="candle-body" />
            </span>
          ))}
        </div>

        {/* başlık */}
        <div className="pa-top">
          <p className="pa-eyebrow">Hogwarts Dungeons</p>
          <h1 className="pa-title text-gilded">The Enchanted Potion Atelier</h1>
        </div>

        {/* sahne: solda arama + zorluk etiketleri, ortada şişe, sağda simya notları */}
        <div className="pa-scene">
          <div className="pa-controls-col">
            <div className="pa-search">
              <SearchBar
                value={searchInput}
                onChange={handleSearchChange}
                label={searchBy === 'name' ? 'Search potions by name' : 'Search potions by effect'}
                placeholder={searchBy === 'name' ? 'Potion name…' : 'Potion effect…'}
              />
              <div className="pa-search__row">
                <span className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-mist">Search by</span>
                <FilterChips label="Search by" options={SEARCH_MODES} value={searchBy} onChange={handleSearchByChange} />
                {hasPotions && (
                  <p className="pa-count">
                    <span className="text-gold-light">{pagination.records.toLocaleString('en-US')}</span>{' '}
                    {pagination.records === 1 ? 'potion' : 'potions'} in the cabinet
                  </p>
                )}
              </div>
            </div>

            <div className="pa-difficulty">
              <p className="pa-difficulty__title">Difficulty</p>
              <FilterChips label="Filter by difficulty" options={DIFFICULTY_OPTIONS} value={difficulty} onChange={handleDifficultyChange} />
              {/* Dürüst bilgi notu: API'de zorluğu kayıtlı olmayan iksirler seviye filtrelerinde görünmez */}
              {difficulty && (
                <p className="pa-difficulty__note">Only potions with a recorded difficulty of exactly “{difficultyLabel}” are shown.</p>
              )}
            </div>
          </div>

          <PotionAtelier
            potion={potion}
            phase={phase}
            awakening={Boolean(awakening)}
            onNext={nextPotion}
            onPrev={previousPotion}
            position={positionLabel}
          >
            {stateMessage}
          </PotionAtelier>

          <div className="pa-side" data-phase={phase ?? undefined}>
            {potion && <PotionNotes potion={potion} />}
          </div>
        </div>

        {/* raflar arası (API sayfaları) gerçek pagination */}
        {hasPotions && <Pagination current={pagination.current} last={pagination.last} onPageChange={handlePageChange} />}
      </section>
    </PageTransition>
  )
}

export default PotionsPage
