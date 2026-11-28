import { useEffect, useState } from 'react'

// Characters sayfasının ilk açılışı: Harry Potter asasını kaldırır ve galeriyi bir büyüyle açar.
//
//  1) Karanlıkta Harry sinematik biçimde belirir (bulanıklıktan netleşir) ve asasını öne uzatır.
//  2) Asanın ucunda küçük bir ışık yanar, nabız gibi atarak güçlenir.
//  3) Uçtan altın / beyaz ışık hüzmeleri, kıvılcımlar ve parçacıklar ekrana yayılır.
//  4) Büyü dalgası bütün ekranı kaplar; Harry ışığın içinde kaybolur, perde açılır ve galeri belirir.
// Hepsi tek bir CSS zaman çizelgesi (index.css → .hp-intro*). Katman tıklamaları engellemez,
// animasyon bitince CharactersPage onu sayfadan kaldırır. Telefonda daha kısa sürer.
//
// Görsel: tr.wikipedia "Harry Potter (karakter)" maddesinin bilgi kutusu görseli (HarryPotterOotP.jpg).
// Lisansı "adil kullanım" (Warner Bros. tanıtım fotoğrafı) → projeye KOPYALANMAZ, Wikimedia'dan yüklenir.
const HARRY_IMAGE = 'https://upload.wikimedia.org/wikipedia/tr/6/61/HarryPotterOotP.jpg'

// Asanın ucu, fotoğrafın içinde (% olarak): ışık tam buradan doğar
const WAND_TIP = { x: 45.5, y: 52.8 }

// Uçtan fırlayan kıvılcımlar: açı (derece), uzaklık (vmax), gecikme (s)
const SPARKS = Array.from({ length: 18 }, (_, i) => ({
  angle: i * 20 + (i % 3) * 7,
  distance: 18 + (i % 4) * 9,
  delay: (i % 6) * 0.05,
}))

// Fotoğraf gelmezse en fazla bu kadar beklenir; sonra büyü Harry'siz başlar
const MAX_WAIT = 1500

// props: ready → zaman çizelgesi başladı mı (CharactersPage), onReady → fotoğraf hazır (ya da bekleme bitti)
function CharactersIntro({ ready, onReady }) {
  // Görsel yüklenemezse büyü yine oynar, yalnızca Harry görünmez
  const [imageFailed, setImageFailed] = useState(false)

  // İlk ziyarette fotoğraf ağdan gelirken animasyon başlamasın (Harry büyünün ortasında "pat" diye belirmesin):
  // karanlık perde bekler, fotoğraf yüklenince ya da MAX_WAIT dolunca her şey birlikte başlar.
  useEffect(() => {
    const id = window.setTimeout(onReady, MAX_WAIT)
    return () => window.clearTimeout(id)
  }, [onReady])

  return (
    <div className="hp-intro" data-ready={ready} aria-hidden="true" style={{ '--tip-fx': WAND_TIP.x / 100, '--tip-fy': WAND_TIP.y / 100 }}>
      <div className="hp-intro__stage" style={{ '--tip-x': `${WAND_TIP.x}%`, '--tip-y': `${WAND_TIP.y}%` }}>
        {!imageFailed && (
          <img
            src={HARRY_IMAGE}
            alt=""
            className="hp-intro__harry"
            fetchPriority="high"
            decoding="async"
            onLoad={onReady}
            onError={() => {
              setImageFailed(true)
              onReady()
            }}
          />
        )}

        {/* asanın ucu: önce küçük ışık, sonra güçlenen nabız ve dönen ışık hüzmeleri */}
        <span className="hp-intro__tip">
          <span className="hp-intro__rays" />
          <span className="hp-intro__core" />
          {SPARKS.map((spark, i) => (
            <i
              key={i}
              style={{
                '--dx': `${Math.cos((spark.angle * Math.PI) / 180) * spark.distance}vmax`,
                '--dy': `${Math.sin((spark.angle * Math.PI) / 180) * spark.distance}vmax`,
                '--d': `${spark.delay}s`,
              }}
            />
          ))}
        </span>
      </div>

      {/* büyü dalgası: asanın ucundan doğar ve bütün ekranı kaplar; Harry solarken o parlamaya devam eder
          (bu yüzden Harry'nin katmanının DIŞINDA, ama asa ucunun ekrandaki yerinde) */}
      <span className="hp-intro__wave" />
    </div>
  )
}

export default CharactersIntro
