import { createContext } from 'react'

// Arka plan müziği için "context" nesnesi — ThemeContext ile aynı yapı.
// MusicProvider buraya { playing, available, toggleMusic } koyar; useMusic hook'u okur.
export const MusicContext = createContext(null)
