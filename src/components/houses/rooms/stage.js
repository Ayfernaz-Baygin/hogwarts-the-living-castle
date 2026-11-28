// Ortak salon sahnelerinin koordinat yardımcısı.
//
// Her salon 1440 × 900 birimlik bir "sahne" üzerine çizilir (SVG viewBox ile aynı).
// Sahne kutusu ekranı her zaman kaplar ve en-boy oranını korur (bkz. index.css → .room-stage).
// Bu yüzden hareketli HTML öğelerini (alev, kabarcık, yıldız…) SVG ile aynı yere koyabiliriz:
//   at(720, 600, 300, 200) → { left: '50%', top: '66.7%', width: '20.8%', height: '22.2%' }
// Hareketli parçaların HTML olması önemli: transform / opacity animasyonları ekran kartında çalışır,
// büyük SVG her karede yeniden çizilmez (akıcılık).
export const STAGE_W = 1440
export const STAGE_H = 900

const pct = (value, total) => `${Math.round((value / total) * 10000) / 100}%`

export function at(x, y, w, h) {
  const style = { left: pct(x, STAGE_W), top: pct(y, STAGE_H) }
  if (w != null) style.width = pct(w, STAGE_W)
  if (h != null) style.height = pct(h, STAGE_H)
  return style
}

// Sabit "rastgele" sayılar: her açılışta aynı, dengeli dağılım (Math.random kullanılmaz)
export const spread = (i, step, range, offset = 0) => offset + ((i * step) % range)
