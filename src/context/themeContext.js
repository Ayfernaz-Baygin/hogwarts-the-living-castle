import { createContext } from 'react'

// Tema için "context" (bağlam) nesnesi — FavoritesContext ile aynı yapı.
// ThemeProvider buraya { theme, toggleTheme } koyar; useTheme hook'u okur.
export const ThemeContext = createContext(null)
