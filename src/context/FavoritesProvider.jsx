import { useEffect, useState } from 'react'
import { FavoritesContext } from './favoritesContext'
import { isValidFavorite, toFavorite } from '../data/favorites'

const STORAGE_KEY = 'hogwarts-favorites'

// Kayıtlı favorileri localStorage'dan okur.
// Veri yoksa, bozuksa ya da beklenen yapıda değilse uygulama çökmez → boş liste ile başlar.
function loadFavorites() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return []

    const parsed = JSON.parse(saved) // bozuk JSON → catch bloğuna düşer
    if (!Array.isArray(parsed)) throw new Error('Saved favorites are not a list')

    // Geçersiz kayıtları ve tekrarları ayıkla
    const seen = new Set()
    return parsed
      .filter((favorite) => {
        if (!isValidFavorite(favorite)) return false
        const key = `${favorite.type}:${favorite.id}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      .map((favorite) => ({
        ...favorite,
        metadata: favorite.metadata && typeof favorite.metadata === 'object' ? favorite.metadata : {},
      }))
  } catch (error) {
    console.warn('Saved favorites could not be read, starting with an empty list.', error)
    return []
  }
}

// Tüm uygulamayı saran sağlayıcı (main.jsx'te kullanılır).
function FavoritesProvider({ children }) {
  // useState(loadFavorites): fonksiyon yalnızca İLK render'da bir kez çalışır → localStorage bir kez okunur
  const [favorites, setFavorites] = useState(loadFavorites)

  // favorites her değiştiğinde localStorage'a yaz
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
    } catch {
      // Gizli sekme veya dolu depolama → kaydedilemez ama uygulama çalışmaya devam eder
    }
  }, [favorites])

  // Bu öğe favorilerde mi?
  const isFavorite = (type, id) => favorites.some((favorite) => favorite.type === type && favorite.id === id)

  // Ekle / çıkar. setFavorites'e fonksiyon veriyoruz → her zaman en güncel listeyle çalışır.
  const toggleFavorite = (type, item) => {
    setFavorites((current) => {
      const exists = current.some((favorite) => favorite.type === type && favorite.id === item.id)
      if (exists) {
        return current.filter((favorite) => !(favorite.type === type && favorite.id === item.id))
      }
      const favorite = toFavorite(type, item)
      return favorite ? [...current, favorite] : current
    })
  }

  const removeFavorite = (type, id) => {
    setFavorites((current) => current.filter((favorite) => !(favorite.type === type && favorite.id === id)))
  }

  // Context'e koyduğumuz değer: her bileşen useFavorites() ile bunlara ulaşır
  const value = {
    favorites,
    count: favorites.length,
    isFavorite,
    toggleFavorite,
    removeFavorite,
  }

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export default FavoritesProvider
