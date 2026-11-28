import { createContext } from 'react'

// Favoriler için "context" (bağlam) nesnesi.
// Provider bu context'e bir değer koyar; useFavorites hook'u bu değeri okur.
// Böylece favorilere props ile katman katman taşımadan her bileşenden ulaşılır.
export const FavoritesContext = createContext(null)
