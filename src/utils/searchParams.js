// URL sorgu parametrelerini (?search=harry&page=2) güncellemek için ortak yardımcı.
// Characters, Spells ve Potions sayfaları bunu kullanır.
//
// Saf (pure) fonksiyon: verilen nesneyi değiştirmez, yeni bir URLSearchParams döndürür.
//
// Örnek:
//   applyParamChanges(new URLSearchParams('search=harry&page=3'), { page: null, house: 'Gryffindor' })
//   → search=harry&house=Gryffindor   (page silindi, house eklendi, search korundu)
export function applyParamChanges(current, changes) {
  const next = new URLSearchParams(current) // kopya → orijinal değişmez

  for (const [key, value] of Object.entries(changes)) {
    if (value === '' || value === null || value === undefined) {
      next.delete(key) // boş değer → parametreyi URL'den kaldır (adres temiz kalır)
    } else {
      next.set(key, String(value)) // ör. page: 2 → "2"
    }
  }

  // changes içinde adı geçmeyen parametrelere dokunulmaz
  return next
}
