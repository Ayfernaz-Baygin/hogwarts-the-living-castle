import { useContext } from 'react'
import { FavoritesContext } from '../context/favoritesContext'

// Favorilere her bileşenden ulaşmak için:
//   const { favorites, count, isFavorite, toggleFavorite, removeFavorite } = useFavorites()
function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) {
    throw new Error('useFavorites must be used inside <FavoritesProvider>')
  }
  return context
}

export default useFavorites
