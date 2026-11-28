import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { endpoints, PAGE_SIZE } from '../../api/client'
import useFetch from '../../hooks/useFetch'
import { applyParamChanges } from '../../utils/searchParams'
import useDebounce from '../../hooks/useDebounce'
import { SPELL_CATEGORIES, SPELL_SCHOOLS } from '../../data/spells'
import PageTransition from '../../components/layout/PageTransition'
import SearchBar from '../../components/ui/SearchBar'
import FilterChips from '../../components/ui/FilterChips'
import Pagination from '../../components/ui/Pagination'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import SpellBook from '../../components/spells/SpellBook'
import SpellSigil from '../../components/spells/SpellSigil'

// Arama alanı seçenekleri
const SEARCH_MODES = [
  { value: 'name', label: 'Name' },
  { value: 'incantation', label: 'Incantation' },
]

// Kategori filtresi seçenekleri: "All Spells" + doğrulanmış kategoriler (kitabın bölüm ayraçları)
const CATEGORY_OPTIONS = [
  { value: '', label: 'All Spells' },
  ...SPELL_CATEGORIES.map((category) => ({ value: category, label: category })),
]

// =========================================================
// Spells sayfası — The Living Spellbook
// Büyüler ekranı kaplayan açık bir kitabın sayfalarında (SpellBook.jsx); sayfalar köşeden ya da ← → ile çevrilir.
// URL ve veri davranışı aynı kaldı: ?search, ?by, ?category, ?page (API sayfası, 24 büyü).
// =========================================================
function SpellsPage() {
  // ---------- 1) Seçimler URL'de: /spells?search=lumos&by=incantation&category=Charm&page=2 ----------
  const [searchParams, setSearchParams] = useSearchParams()

  const searchInput = searchParams.get('search') ?? ''
  const searchBy = searchParams.get('by') === 'incantation' ? 'incantation' : 'name' // varsayılan: isim
  const category = searchParams.get('category') ?? ''
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const search = useDebounce(searchInput.trim(), 400)
  const resultsRef = useRef(null)

  // ---------- 2) Veri ----------
  const { data: spells, pagination, status, error, retry } = useFetch(
    endpoints.spells({ page, search, searchBy, category }),
  )

  // ---------- 3) Kitapta açık olan sayfa ----------
  // Bir API sayfası kitapta 8 sayfa tutar; hangisinin açık olduğu burada saklanır.
  // "key" o anki sorguyu tanımlar: arama / filtre / sayfa değişince key değişir → kitap baştan (0) açılır.
  // Önceki API sayfasına dönülürken 'last' → o bölümün son sayfaları açılır.
  const keyFor = (pageNumber) => `${search}|${searchBy}|${category}|${pageNumber}`
  const [bookPosition, setBookPosition] = useState({ key: keyFor(page), start: 0 })
  const startPage = bookPosition.key === keyFor(page) ? bookPosition.start : 0

  // ---------- 4) URL'yi güncelleme (ortak yardımcı: utils/searchParams.js) ----------
  const updateParams = (changes, { replace = false } = {}) => {
    setSearchParams((current) => applyParamChanges(current, changes), { replace })
  }

  // Arama, arama alanı ya da kategori değişince sayfa 1'e dön
  const handleSearchChange = (value) => updateParams({ search: value, page: null }, { replace: true })
  // 'name' varsayılan olduğu için URL'ye yazmıyoruz → adres kısa kalır
  const handleSearchByChange = (value) => updateParams({ by: value === 'name' ? null : value, page: null })
  const handleCategoryChange = (value) => updateParams({ category: value, page: null })

  // kitabın içinde sayfa çevirme (aynı API sayfası)
  const handleBookTurn = (start) => setBookPosition({ key: keyFor(page), start })
  // başka bir API sayfasına geçiş: kitap çevrilirken ya da alttaki Prev / Next ile
  const goToChapter = (newPage, start = 0) => {
    setBookPosition({ key: keyFor(newPage), start })
    updateParams({ page: newPage > 1 ? newPage : null })
  }
  const handlePageChange = (newPage) => {
    goToChapter(newPage)
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const clearFilters = () => setSearchParams({})

  // Sonuç yoksa: isimle aranıyorsa incantation'da denemeyi öner (örn. "expecto" → Patronus Charm)
  const otherMode = searchBy === 'name' ? 'incantation' : 'name'
  const emptyMessage = search
    ? `No spell ${searchBy === 'name' ? 'named' : 'with the incantation'} “${search}”${
        category ? ` in the ${category} category` : ''
      }. Try searching by ${otherMode} instead.`
    : category
      ? `No spells are recorded on this page of the ${category} category.`
      : 'This page of the spellbook is empty.'

  const hasSpells = status === 'success' && spells.length > 0

  // Kitabın sayfalarının üstünde gösterilen durum (kitap ekranda kalır, yalnızca içerik değişir)
  let overlay = null
  if (status === 'loading') {
    overlay = (
      <div role="status" className="lb-loading">
        <span className="lb-loading__quill" aria-hidden="true" />
        Turning the pages of the spellbook…
      </div>
    )
  } else if (status === 'error' || status === 'not-found') {
    overlay = <ErrorState message={error} onRetry={retry} />
  } else if (status === 'success' && spells.length === 0) {
    overlay = (
      <EmptyState
        title="No Spells Found"
        message={emptyMessage}
        // aramada sonuç yoksa → diğer alanda ara; kategori boşsa → filtreleri temizle
        actionLabel={search ? `Search by ${otherMode}` : 'Clear Filters'}
        onAction={search ? () => handleSearchByChange(otherMode) : clearFilters}
      />
    )
  }

  // ---------- 5) Görünüm ----------
  return (
    <PageTransition>
      <section className="living-spellbook">
        {/* başlık + kitabın indeksi (arama mührü) */}
        <div className="lb-top">
          <div className="lb-title">
            <p className="lb-title__eyebrow">Hogwarts Library</p>
            <h1 className="lb-title__name text-gilded">The Living Spellbook</h1>
          </div>

          <div className="lb-index">
            <SearchBar
              value={searchInput}
              onChange={handleSearchChange}
              label={searchBy === 'name' ? 'Search spells by name' : 'Search spells by incantation'}
              placeholder={searchBy === 'name' ? 'Spell name…' : 'Incantation…'}
            />
            <div className="lb-index__row">
              <span className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-mist">Search by</span>
              <FilterChips label="Search by" options={SEARCH_MODES} value={searchBy} onChange={handleSearchByChange} />
              {hasSpells && (
                <p className="lb-index__count">
                  <span className="text-gold-light">{pagination.records.toLocaleString('en-US')}</span>{' '}
                  {pagination.records === 1 ? 'spell' : 'spells'} recorded
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Kitap: kategoriler üst kenarda bölüm ayracı, büyüler sayfalarda */}
        <div ref={resultsRef} className="scroll-mt-24">
          <SpellBook
            spells={hasSpells ? spells : null}
            page={page}
            lastPage={hasSpells ? pagination.last : page}
            startPage={startPage}
            // arşiv numarası: önceki API sayfalarındaki kayıtlar + 1
            firstNumber={hasSpells ? (pagination.current - 1) * PAGE_SIZE + 1 : 1}
            totalRecords={hasSpells ? pagination.records : 0}
            onTurn={handleBookTurn}
            onChapter={goToChapter}
            tabs={<FilterChips label="Filter by category" options={CATEGORY_OPTIONS} value={category} onChange={handleCategoryChange} />}
            overlay={overlay}
          />
        </div>

        {/* bölümler arası (API sayfaları) gerçek pagination */}
        {hasSpells && <Pagination current={pagination.current} last={pagination.last} onPageChange={handlePageChange} />}

        {/* kenar boşluğundaki simgelerin açıklaması (okullar gerçek kategorilerden çıkarılır) */}
        <ul className="lb-legend" aria-label="Schools of magic">
          {SPELL_SCHOOLS.map((school) => (
            <li key={school.id} data-school={school.id}>
              <SpellSigil school={school.id} className="lb-legend__sigil" />
              {school.label}
            </li>
          ))}
        </ul>
      </section>
    </PageTransition>
  )
}

export default SpellsPage
