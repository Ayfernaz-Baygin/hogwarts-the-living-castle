import { useContext } from 'react'
import { ThemeContext } from '../context/themeContext'

// Temaya her bileşenden ulaşmak için:
//   const { theme, toggleTheme } = useTheme()   → theme: 'nox' | 'lumos'
function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used inside <ThemeProvider>')
  }
  return context
}

export default useTheme
