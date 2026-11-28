import { useEffect, useState } from 'react'
import { MusicContext } from './musicContext'

const MUSIC_SRC = '/audio/school-of-magic.mp3' // public/audio içindeki dosya
const STORAGE_KEY = 'hogwarts-music'          // 'off' → kullanıcı müziği kapattı
const VOLUME = 0.2                            // varsayılan ses seviyesi: %20

// Bir kullanıcı etkileşimi sayılan olaylar (tarayıcı ancak bunlardan sonra ses çalmaya izin verir)
const INTERACTION_EVENTS = ['click', 'keydown', 'touchend']

// TEK bir Audio nesnesi: ilk ihtiyaçta bir kez oluşturulur, sonra hep aynısı kullanılır.
// Provider uygulamanın en dışında (main.jsx) olduğu için sayfa değişince müzik kesilmez.
let sharedAudio = null
function getAudio() {
  if (!sharedAudio) {
    sharedAudio = new Audio(MUSIC_SRC)
    sharedAudio.loop = true
    sharedAudio.volume = VOLUME
    sharedAudio.preload = 'none' // müzik kapalıysa dosya hiç indirilmez
  }
  return sharedAudio
}

// Kayıtlı tercih: yalnızca kullanıcı kapattıysa ('off') müzik kapalı başlar
function loadEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

function saveEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
  } catch {
    // kaydedilemezse tercih yalnızca bu oturumda geçerli olur
  }
}

function MusicProvider({ children }) {
  const [enabled, setEnabled] = useState(loadEnabled) // kullanıcının tercihi
  const [playing, setPlaying] = useState(false)       // müzik şu an gerçekten çalıyor mu
  const [available, setAvailable] = useState(true)    // dosya bulunup çalınabildi mi

  // Audio olaylarını state'e bağla → düğme her zaman gerçek durumu gösterir
  useEffect(() => {
    const audio = getAudio()
    const onPlaying = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onError = () => {
      setAvailable(false) // dosya yoksa / açılamıyorsa düğme gizlenir
      setPlaying(false)
    }
    audio.addEventListener('playing', onPlaying)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('error', onError)

    // Dosya gerçekten var mı? (Yalnızca başlık bilgisi istenir, müzik indirilmez.)
    // Yoksa sunucu 404 ya da sitenin HTML sayfasını döndürür → düğme hiç gösterilmez.
    fetch(MUSIC_SRC, { method: 'HEAD' })
      .then((response) => {
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) onError()
      })
      .catch(() => {}) // ağ hatası: karar, çalma denemesindeki 'error' olayına kalır

    return () => {
      audio.removeEventListener('playing', onPlaying)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('error', onError)
    }
  }, [])

  // Tercih açıksa çalmayı dene. Tarayıcı otomatik çalmayı engellerse (NotAllowedError)
  // ilk kullanıcı etkileşiminde (tıklama, tuş, dokunma) bir kez daha dene.
  useEffect(() => {
    const audio = getAudio()
    if (!enabled || !available) {
      audio.pause()
      return
    }

    let cancelled = false
    const removeListeners = () => {
      INTERACTION_EVENTS.forEach((type) => document.removeEventListener(type, onInteraction, true))
    }
    function onInteraction(event) {
      // Müzik düğmesine basıldıysa işi düğmenin kendisi yapar (yoksa açıp hemen kapatırdı)
      if (event.target.closest?.('[data-music-toggle]')) return
      removeListeners()
      audio.play().catch(() => {})
    }

    audio.play().catch((error) => {
      if (!cancelled && error.name === 'NotAllowedError') {
        INTERACTION_EVENTS.forEach((type) => document.addEventListener(type, onInteraction, true))
      }
    })

    return () => {
      cancelled = true
      removeListeners()
    }
  }, [enabled, available])

  // Navbar'daki düğme: çalıyorsa kapat (ve hatırla), çalmıyorsa hemen başlat
  const toggleMusic = () => {
    if (playing) {
      setEnabled(false)
      saveEnabled(false)
    } else {
      setEnabled(true)
      saveEnabled(true)
      getAudio().play().catch(() => {}) // tıklamanın içinde çağrılır → tarayıcı izin verir
    }
  }

  return <MusicContext.Provider value={{ playing, available, toggleMusic }}>{children}</MusicContext.Provider>
}

export default MusicProvider
