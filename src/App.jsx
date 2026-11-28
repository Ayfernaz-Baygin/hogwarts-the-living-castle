import { lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
// Ana sayfa ve 404 normal (eager) import: ilk açılışta hemen lazım + çok küçükler
import Home from './pages/Home'
import ComingSoon from './pages/ComingSoon'

// Route bazlı kod bölme (code splitting):
// lazy() → sayfanın kodu ana pakete girmez, ayrı bir dosyaya (chunk) ayrılır
// ve yalnızca o sayfaya ilk gidildiğinde indirilir.
// İndirme sürerken Layout içindeki <Suspense> bir yükleme ekranı gösterir.
const CharactersPage = lazy(() => import('./pages/characters/CharactersPage'))
const CharacterDetailPage = lazy(() => import('./pages/characters/CharacterDetailPage'))
const SpellsPage = lazy(() => import('./pages/spells/SpellsPage'))
const PotionsPage = lazy(() => import('./pages/potions/PotionsPage'))
const BooksPage = lazy(() => import('./pages/books/BooksPage'))
const HousesPage = lazy(() => import('./pages/houses/HousesPage'))
const HouseDetailPage = lazy(() => import('./pages/houses/HouseDetailPage'))
const FavoritesPage = lazy(() => import('./pages/favorites/FavoritesPage'))
const SortingHatPage = lazy(() => import('./pages/sorting/SortingHatPage'))

// Tüm sayfa yönlendirmeleri (routing) burada.
// Layout içindeki sayfalar ortak navbar, footer ve arka planı paylaşır.
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/characters" element={<CharactersPage />} />
        {/* Dinamik route: ":slug" URL'deki değişken kısım → useParams ile okunur */}
        <Route path="/characters/:slug" element={<CharacterDetailPage />} />
        <Route path="/spells" element={<SpellsPage />} />
        <Route path="/potions" element={<PotionsPage />} />
        <Route path="/books" element={<BooksPage />} />
        {/* Kitap detayı da aynı kütüphane sayfası: kitap raftan çıkar (BooksPage yeniden kurulmaz) */}
        <Route path="/books/:slug" element={<BooksPage />} />
        <Route path="/houses" element={<HousesPage />} />
        <Route path="/houses/:id" element={<HouseDetailPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/sorting-hat" element={<SortingHatPage />} />
        <Route
          path="*"
          element={<ComingSoon title="Lost in the Corridors" description="The staircases must have moved — this page does not exist." />}
        />
      </Route>
    </Routes>
  )
}

export default App
