// =========================================================
// SortingHatCharacter — Seçmen Şapka: Harry Potter filmlerindeki gerçek aksesuarın fotoğrafı
//
// Görsel: public/images/sorting/sorting-hat.webp — kaynak: Harry Potter Wiki (Fandom) → File:Sorting_Hat.png
// (2220 × 2000 film aksesuarı fotoğrafı, şeffaf zemin; sayfada 1110 × 1000'e küçültülmüş hâli kullanılır).
// Fotoğrafın dokusu, rengi, yamaları ve dikişleri değiştirilmez; üzerine göz / ağız ÇİZİLMEZ.
//
// Hareket nasıl yapılıyor:
//   Aynı fotoğrafın küçük bölgeleri ayrı katmanlar olarak üst üste konur (uç, kaş kıvrımı, göz kıvrımı,
//   ağız kıvrımı ve dudaklar); her bölgenin kenarı yumuşak bir maskeyle silinir. Dururken görüntü
//   fotoğrafın birebir aynısıdır. Bu bölgeler çok az kaydırılınca şapka kaşını kaldırır, kıvrımı kısılır,
//   ağız kıvrımı açılıp kapanır, ucu salınır. Ağzın içindeki karanlık da yine aynı fotoğrafın koyu kopyasıdır.
//
// İfadeler SortingStage'in verdiği CSS değişkenleriyle (--hat-eye, --hat-brow-l/-r, --hat-brow-turn,
// --hat-mouth, --hat-look, --hat-tilt) ve sahnenin aşamasıyla (intro / quiz / thinking / result) sürülür.
// Görünüm ve animasyonlar: sorting-ceremony.css → "Seçmen Şapka (fotoğraf)"
// =========================================================

const HAT_IMAGE = '/images/sorting/sorting-hat.webp'

function SortingHatCharacter() {
  return (
    <div className="sorting-hat" aria-hidden="true" style={{ '--hat-img': `url(${HAT_IMAGE})` }}>
      <img className="sorting-hat__base" src={HAT_IMAGE} alt="" width="1110" height="1000" decoding="async" />
      <span className="sorting-hat__part sorting-hat__tip" />
      <span className="sorting-hat__part sorting-hat__mouth-dark" />
      <span className="sorting-hat__part sorting-hat__lip-up" />
      <span className="sorting-hat__part sorting-hat__lip-low" />
      <span className="sorting-hat__part sorting-hat__eye" />
      <span className="sorting-hat__part sorting-hat__brow" />
    </div>
  )
}

export default SortingHatCharacter
