// Kitap sayfalarının küçük yardımcı fonksiyonları (veri uydurmaz, yalnızca biçimlendirir).

export const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

// "Harry Potter and the Philosopher's Stone"
//   → { series: 'Harry Potter and', main: "the Philosopher's Stone" }
// Başlık bu kalıpta değilse tamamı "main" olur.
export function splitTitle(title = '') {
  const prefix = 'Harry Potter and '
  if (title.startsWith(prefix)) {
    return { series: prefix.trim(), main: title.slice(prefix.length) }
  }
  return { series: null, main: title }
}

// "1997-06-26" → "26 June 1997"
// timeZone: 'UTC' → saat dilimi farkı yüzünden tarih bir gün kaymasın
export function formatReleaseDate(date) {
  if (!date) return null
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

// "1997-06-26" → "1997"
export function getYear(date) {
  return date ? date.slice(0, 4) : null
}

// Kitapları çıkış tarihine göre sıralar (orijinal diziyi değiştirmeden kopyasını sıralar)
export function sortByRelease(books) {
  return [...books].sort((a, b) => (a.release_date ?? '').localeCompare(b.release_date ?? ''))
}

// The Enchanted Library: 7 gerçek kitabın cilt renkleri (raftaki sırt ve raftan çıkan 3D kitap aynı rengi kullanır).
// Yalnızca görsel; API verisi değildir.
export const BOOK_COLORS = ['#5b1820', '#1f4a36', '#1d2c52', '#4a2350', '#6a2a14', '#24402c', '#2a1d3f']
