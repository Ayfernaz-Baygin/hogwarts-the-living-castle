import { useContext } from 'react'
import { MusicContext } from '../context/musicContext'

// Arka plan müziğine her bileşenden ulaşmak için:
//   const { playing, available, toggleMusic } = useMusic()
function useMusic() {
  const context = useContext(MusicContext)
  if (!context) {
    throw new Error('useMusic must be used inside <MusicProvider>')
  }
  return context
}

export default useMusic
