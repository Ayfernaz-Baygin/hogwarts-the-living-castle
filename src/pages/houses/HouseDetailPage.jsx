import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { endpoints } from '../../api/client'
import useFetch from '../../hooks/useFetch'
import { findHouseById, houses } from '../../data/houses'
import { houseCrestImage } from '../../data/housePortraits'
import PageTransition from '../../components/layout/PageTransition'
import EmptyState from '../../components/ui/EmptyState'
import CommonRoom from '../../components/houses/CommonRoom'
import PortraitWall from '../../components/houses/PortraitWall'

// =========================================================
// Sayfa: /houses/:id   (örn. /houses/gryffindor)
//   1) evin ortak salonu (CommonRoom): büyük sahne, arma, değerler, kurucu portresi, üye sayısı
//   2) portre duvarı (PortraitWall): evin tanınmış üyeleri → Character Detail
//   3) diğer evlere bağlantılar
// =========================================================
function HouseDetailPage() {
  // useParams → URL'deki ":id" kısmı; ev bilgisi yerel veriden (houses.js) bulunur
  const { id } = useParams()
  const house = findHouseById(id)
  const navigate = useNavigate()

  // Arşivdeki toplam üye sayısı: API'nin sayfalama bilgisinden (records) okunur.
  // Hook'lar her render'da aynı sırayla ve koşulsuz çağrılmalıdır → ev bulunamazsa URL yerine null (istek atılmaz).
  // Not: API'deki ev filtresi büyük/küçük harfe duyarlı → "Gryffindor" (house.name) gönderiyoruz.
  const members = useFetch(house ? endpoints.characters({ house: house.name }) : null)

  // Sekme başlığı
  useEffect(() => {
    if (!house) return
    const previousTitle = document.title
    document.title = `${house.name} · Hogwarts – The Living Castle`
    return () => {
      document.title = previousTitle
    }
  }, [house])

  // ---------- Bilinmeyen ev: /houses/durmstrang ----------
  if (!house) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6">
          <EmptyState
            title="House Not Found"
            message={`There is no Hogwarts house called “${id}”. The castle has only four.`}
            actionLabel="See the Four Houses"
            onAction={() => navigate('/houses')}
          />
        </div>
      </PageTransition>
    )
  }

  const otherHouses = houses.filter((other) => other.id !== house.id)

  return (
    <PageTransition>
      {/* ================= Evin ortak salonu ================= */}
      {/* key: başka bir eve geçince salon (ve giriş animasyonu) baştan kurulur */}
      <CommonRoom key={house.id} house={house} memberCount={members.status === 'success' ? members.pagination.records : null} memberStatus={members.status} />

      {/* ================= Portre duvarı (evin tanınmış üyeleri) ================= */}
      {/* "Try Again" üye sayısını da yeniden ister (ikisi de aynı API'den) */}
      <PortraitWall key={`wall-${house.id}`} house={house} onRetry={members.retry} />

      {/* ================= Diğer evler ================= */}
      <section className="mx-auto max-w-4xl px-4 pb-24 pt-16 text-center sm:px-6">
        <p className="font-display text-xs uppercase tracking-[0.35em] text-gold/70">Visit Another House</p>
        <ul className="mt-6 flex flex-wrap justify-center gap-6 sm:gap-10">
          {otherHouses.map((other) => (
            <li key={other.id}>
              <Link to={`/houses/${other.id}`} className="group flex flex-col items-center gap-3">
                <img
                  src={houseCrestImage(other.id)}
                  alt=""
                  width="64"
                  height="72"
                  loading="lazy"
                  className="h-20 w-auto drop-shadow-[0_6px_10px_rgb(0_0_0/0.45)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105"
                />
                <span className="font-display text-xs uppercase tracking-[0.2em] text-parchment/75 transition-colors group-hover:text-parchment">
                  {other.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageTransition>
  )
}

export default HouseDetailPage
