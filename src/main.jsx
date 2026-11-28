import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import FavoritesProvider from './context/FavoritesProvider'
import ThemeProvider from './context/ThemeProvider'
import MusicProvider from './context/MusicProvider'

// BrowserRouter: tüm uygulamayı sarar, böylece sayfalar arası geçiş (routing) çalışır
// ThemeProvider: Lumos / Nox temasını tüm uygulamaya açar (React Context)
// MusicProvider: arka plan müziği; sayfaların dışında olduğu için sayfa değişince kesilmez
// FavoritesProvider: favorileri tüm sayfalara ve bileşenlere açar (React Context)
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <MusicProvider>
          <FavoritesProvider>
            <App />
          </FavoritesProvider>
        </MusicProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
