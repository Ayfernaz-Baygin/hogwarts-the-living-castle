import { useEffect, useState } from 'react'
import { ThemeContext } from './themeContext'

const STORAGE_KEY = 'hogwarts-theme'
const THEMES = ['nox', 'lumos'] // nox: karanlık (varsayılan), lumos: aydınlık parşömen

// Mobil tarayıcının adres çubuğu rengi (<meta name="theme-color">) — sayfa arka planıyla aynı (index.css → --color-ink)
const BROWSER_COLORS = { nox: '#0d0b09', lumos: '#f4ead5' }

// Kayıtlı temayı okur. Kayıt yoksa, geçersizse ya da localStorage erişilemezse → 'nox'.
function loadTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return THEMES.includes(saved) ? saved : 'nox'
  } catch {
    return 'nox'
  }
}

// Tema değişirken renkler kısa bir geçişle değişsin diye <html>'e geçici bir sınıf eklenir.
// Geçişin kendisi index.css'te (.theme-switching). "Hareketi azalt" açıksa CSS geçiş uygulamaz.
function startThemeTransition() {
  const root = document.documentElement
  root.classList.add('theme-switching')
  window.setTimeout(() => root.classList.remove('theme-switching'), 400)
}

function ThemeProvider({ children }) {
  // Lazy başlangıç değeri: localStorage yalnızca ilk render'da bir kez okunur
  const [theme, setTheme] = useState(loadTheme)

  // Tema değişince:
  // 1) <html data-theme="lumos|nox"> → index.css'teki renk değişkenleri buna göre seçilir
  // 2) mobil tarayıcı çubuğunun rengini temaya uydur
  // 3) tercihi localStorage'a kaydet (gizli pencere vb. hatalarda uygulama çökmesin)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BROWSER_COLORS[theme])
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // kaydedilemezse tema yalnızca bu oturumda geçerli olur
    }
  }, [theme])

  const toggleTheme = () => {
    startThemeTransition()
    setTheme((current) => (current === 'nox' ? 'lumos' : 'nox'))
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

export default ThemeProvider
