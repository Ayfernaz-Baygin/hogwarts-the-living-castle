import { Link } from 'react-router-dom'
import useFavorites from '../../hooks/useFavorites'
import { favoriteLink, fromFavorite } from '../../data/favorites'
import PageTransition from '../../components/layout/PageTransition'
import SectionHeading from '../../components/ui/SectionHeading'
import Button from '../../components/ui/Button'
import HeartIcon from '../../components/ui/HeartIcon'
import CharacterCard from '../../components/characters/CharacterCard'
import SpellCard from '../../components/spells/SpellCard'
import PotionCard from '../../components/potions/PotionCard'
import BookCard from '../../components/books/BookCard'

// Gruplar: her türün başlığı ve kendi sayfasındaki ızgarası
const GROUPS = [
  { type: 'character', title: 'Characters', grid: 'grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4' },
  { type: 'spell', title: 'Spells', grid: 'grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3' },
  { type: 'potion', title: 'Potions', grid: 'grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3' },
  { type: 'book', title: 'Books', grid: 'grid grid-cols-2 gap-y-14 sm:grid-cols-3 lg:grid-cols-4' },
]

// Boş koleksiyondan gidilebilecek bölümler
const EXPLORE_LINKS = [
  { to: '/characters', label: 'Characters' },
  { to: '/spells', label: 'Spells' },
  { to: '/potions', label: 'Potions' },
  { to: '/books', label: 'Books' },
]

// Büyü ve iksirlerin detay sayfası yok → kartın altına, listede adıyla aranmış hali açan bağlantı
function FindLink({ favorite, label }) {
  return (
    <Link
      to={favoriteLink(favorite)}
      className="relative mt-5 inline-flex items-center justify-center gap-2 self-center font-display text-[0.6rem] uppercase tracking-[0.25em] text-gold transition-colors hover:text-gold-light"
    >
      {label} <span aria-hidden="true">→</span>
    </Link>
  )
}

// Favori kaydını, türüne göre MEVCUT kart bileşeniyle çizer.
// Kartlardaki kalp butonu burada "Remove from favorites" olarak çalışır → kart listeden kalkar.
function FavoriteCard({ favorite, index }) {
  const item = fromFavorite(favorite)

  if (favorite.type === 'character') return <CharacterCard character={item} index={index} />
  if (favorite.type === 'spell') {
    return (
      <SpellCard spell={item} index={index}>
        <FindLink favorite={favorite} label="Find in the Spellbook" />
      </SpellCard>
    )
  }
  if (favorite.type === 'potion') {
    return (
      <PotionCard potion={item} index={index}>
        <FindLink favorite={favorite} label="Find in the Cabinet" />
      </PotionCard>
    )
  }
  return <BookCard book={item} index={index} />
}

function FavoritesPage() {
  // Context'ten gelen favoriler — props ile taşımaya gerek yok
  const { favorites, count } = useFavorites()

  // Her grup için o türdeki favoriler (boş gruplar gösterilmez)
  const groups = GROUPS.map((group) => ({
    ...group,
    items: favorites.filter((favorite) => favorite.type === group.type),
  })).filter((group) => group.items.length > 0)

  return (
    <PageTransition>
      <section className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6">
        <SectionHeading as="h1" eyebrow="Your Collection" title="Favorites">
          The portraits, spells, potions and books you have chosen to keep close — saved in this browser.
        </SectionHeading>

        {count === 0 ? (
          // ---------- Boş koleksiyon ----------
          <div className="panel mx-auto max-w-xl px-6 py-14 text-center sm:px-10">
            <HeartIcon className="mx-auto h-12 w-12 text-gold/50" />
            <h2 className="mt-5 text-2xl text-gilded">Your Collection Is Empty</h2>
            <p className="mt-3 text-mist">
              Tap the heart on any portrait, spell, potion or book to keep it here for later.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {EXPLORE_LINKS.map((link) => (
                <Button key={link.to} to={link.to} variant="ghost">
                  {link.label}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* özet + gruplara hızlı geçiş */}
            <p className="text-center text-sm text-mist">
              <span className="text-gold-light">{count}</span> {count === 1 ? 'treasure' : 'treasures'} saved
            </p>
            <nav aria-label="Favorite groups" className="mt-4 flex flex-wrap justify-center gap-2">
              {groups.map((group) => (
                <a
                  key={group.type}
                  href={`#favorites-${group.type}`}
                  className="rounded-full border border-gold/20 px-4 py-1.5 font-display text-[0.6rem] uppercase tracking-[0.2em] text-parchment/75 transition-colors hover:border-gold/50 hover:text-parchment"
                >
                  {group.title} <span className="text-gold">({group.items.length})</span>
                </a>
              ))}
            </nav>

            {/* ---------- Gruplar ---------- */}
            {groups.map((group) => (
              <section key={group.type} id={`favorites-${group.type}`} className="mt-16 scroll-mt-28">
                <h2 className="mb-6 flex items-center gap-3 font-display text-sm uppercase tracking-[0.3em] text-gold">
                  <span aria-hidden="true" className="text-[0.6rem] text-gold/60">✦</span>
                  {group.title}
                  <span className="text-mist">({group.items.length})</span>
                </h2>
                <ul className={group.grid}>
                  {group.items.map((favorite, index) => (
                    <FavoriteCard key={favorite.id} favorite={favorite} index={index} />
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </section>
    </PageTransition>
  )
}

export default FavoritesPage
