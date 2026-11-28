import { useEffect, useState } from 'react'
import { fetchFromApi } from '../api/client'

// =========================================================
// useFetch — bir URL'den veri çeken özel (custom) hook
//
// Kullanım:
//   const { data, pagination, status, error, retry } = useFetch(endpoints.spells({ page: 2 }))
//
//   status: 'loading' | 'success' | 'error' | 'not-found' (API 404 döndürdü)
//   retry():  hata sonrası "Tekrar dene" butonu için
//
// URL değiştiğinde (örn. arama yapıldı, sayfa değişti) veri otomatik yeniden çekilir.
// =========================================================
function useFetch(url) {
  // --- useState: bileşenin hatırladığı değerler ---
  const [data, setData] = useState(null)
  const [pagination, setPagination] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0) // retry() her çağrıldığında artar

  // --- useEffect: render sonrası "yan etki" (API isteği) ---
  // Bağımlılık dizisi [url, attempt]: bunlardan biri değişince effect yeniden çalışır.
  useEffect(() => {
    if (!url) return

    // AbortController: kullanıcı sayfadan ayrılırsa ya da URL değişirse
    // eski isteği iptal eder → eski cevap yeni verinin üzerine yazılmaz.
    const controller = new AbortController()

    async function loadData() {
      setStatus('loading')
      setError(null)

      try {
        const result = await fetchFromApi(url, controller.signal)
        setData(result.data)
        setPagination(result.pagination)
        setStatus('success')
      } catch (err) {
        if (err.name === 'AbortError') return // iptal edildi, bir şey yapma
        setError(err.message)
        setStatus(err.status === 404 ? 'not-found' : 'error')
      }
    }

    loadData()

    // Temizlik (cleanup) fonksiyonu: effect yeniden çalışmadan önce ya da
    // bileşen ekrandan kalkınca çağrılır.
    return () => controller.abort()
  }, [url, attempt])

  const retry = () => setAttempt((count) => count + 1)

  return { data, pagination, status, error, retry }
}

export default useFetch
