// =========================================================
// PotterDB API istemcisi — tüm API çağrıları bu dosyadan geçer.
// Dokümantasyon: https://docs.potterdb.com
//
// PotterDB "JSON:API" formatında cevap verir:
// {
//   data: [{ id, type, attributes: { name, image, ... } }],   ← liste ya da tek nesne
//   meta: { pagination: { current, next, last, records } }   ← yalnızca listelerde
// }
// =========================================================

const BASE_URL = 'https://api.potterdb.com/v1'

// Bir sayfada kaç kayıt gelsin (API en fazla 100'e izin veriyor)
export const PAGE_SIZE = 24

// ---------- 1) URL oluşturma ----------
// buildUrl('/spells', { 'page[number]': 2 })
//   → "https://api.potterdb.com/v1/spells?page%5Bnumber%5D=2"
// Boş değerler (undefined, null, '') URL'ye eklenmez → filtre seçilmemişse gönderilmez.
export function buildUrl(path, params = {}) {
  const url = new URL(BASE_URL + path)

  for (const [key, value] of Object.entries(params)) {
    // Dizi değer → aynı anahtar her eleman için tekrar eklenir:
    // { 'filter[name_in][]': ['Dobby', 'Cho Chang'] } → ?filter[name_in][]=Dobby&filter[name_in][]=Cho+Chang
    if (Array.isArray(value)) {
      value.forEach((item) => url.searchParams.append(key, item))
    } else if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value)
    }
  }

  return url.toString()
}

// ---------- 2) Endpoint'ler ----------
// Sayfalar URL'leri elle yazmaz, buradan alır.
// PotterDB filtreleri: filter[alan_cont] = içerir, filter[alan_eq] = eşittir
// Dikkat: API tanımadığı filtreleri hata vermeden YOK SAYAR.
export const endpoints = {
  characters: ({ page = 1, search = '', house = '' } = {}) =>
    buildUrl('/characters', {
      'page[number]': page,
      'page[size]': PAGE_SIZE,
      'filter[name_cont]': search,
      'filter[house_eq]': house, // "Gryffindor", "Slytherin", ...
      sort: 'name',
    }),

  // Adı listede olan karakterler (tek istekte, en fazla 100). Characters galerisi kullanır.
  // names: PotterDB'deki tam adlar → filter[name_in] (adı bunlardan BİRİNE eşit olanlar)
  charactersByName: (names = []) =>
    buildUrl('/characters', {
      'page[size]': 100,
      'filter[name_in][]': names,
    }),

  // searchBy: 'name' | 'incantation'
  // API "isim VEYA incantation" aramasını tek istekte desteklemiyor
  // (name_or_incantation_cont → 500 hatası), bu yüzden kullanıcı hangi alanda aranacağını seçer.
  spells: ({ page = 1, search = '', searchBy = 'name', category = '' } = {}) =>
    buildUrl('/spells', {
      'page[number]': page,
      'page[size]': PAGE_SIZE,
      // [ ... ] : hesaplanan anahtar (computed key) → hangi filtre adının kullanılacağını seçer
      [searchBy === 'incantation' ? 'filter[incantation_cont]' : 'filter[name_cont]']: search,
      'filter[category_eq]': category, // "Charm", "Curse", "Jinx", ...
      sort: 'name',
    }),

  // searchBy: 'name' | 'effect' (API "isim VEYA effect" aramasını desteklemiyor → 500 hatası)
  potions: ({ page = 1, search = '', searchBy = 'name', difficulty = '' } = {}) =>
    buildUrl('/potions', {
      'page[number]': page,
      'page[size]': PAGE_SIZE,
      [searchBy === 'effect' ? 'filter[effect_cont]' : 'filter[name_cont]']: search,
      'filter[difficulty_eq]': difficulty, // "Beginner", "Advanced", ...
      sort: 'name',
    }),

  // Yalnızca 7 kitap var → sayfalama gerekmez
  books: () => buildUrl('/books'),

  // Tek kayıt: id ya da slug ile ("harry-potter" gibi)
  character: (slug) => buildUrl(`/characters/${slug}`),
  spell: (slug) => buildUrl(`/spells/${slug}`),
  potion: (slug) => buildUrl(`/potions/${slug}`),
  book: (slug) => buildUrl(`/books/${slug}`),
  // En uzun kitapta 38 bölüm var → hepsi tek istekte gelsin, bölüm sırasına göre
  bookChapters: (slug) => buildUrl(`/books/${slug}/chapters`, { 'page[size]': 100, sort: 'order' }),
}

// ---------- 3) Veriyi düzleştirme ----------
// { id, attributes: { name, house } }  →  { id, name, house }
// Böylece bileşenlerde item.attributes.name yerine item.name yazarız.
function flatten(item) {
  return { id: item.id, ...item.attributes }
}

// ---------- 4) İsteği gönderme ----------
// Başarılı olursa { data, pagination } döner; sorun olursa anlaşılır bir Error fırlatır.
// signal: istek yarıda iptal edilebilsin diye (useFetch kullanıyor).
export async function fetchFromApi(url, signal) {
  let response

  try {
    response = await fetch(url, { signal })
  } catch (error) {
    // İptal edilen istekleri olduğu gibi ilet (bu bir hata sayılmaz)
    if (error.name === 'AbortError') throw error
    // İnternet yok, sunucuya ulaşılamıyor vb.
    throw new Error('The owls could not reach the castle. Please check your connection.')
  }

  if (!response.ok) {
    let message = `Something went wrong in the archives (error ${response.status}).`
    if (response.status === 404) message = 'This record could not be found in the castle archives.'
    if (response.status === 429) message = 'Too many owls at once! Please wait a moment and try again.'

    const error = new Error(message)
    error.status = response.status // useFetch "bulunamadı" (404) durumunu ayırt edebilsin
    throw error
  }

  const json = await response.json()
  const pagination = json.meta?.pagination

  return {
    data: Array.isArray(json.data) ? json.data.map(flatten) : flatten(json.data),
    // Tek kayıtlarda pagination yok → null.
    // Sonuç tek sayfaya sığarsa API "last" alanını göndermez → current ile tamamlıyoruz.
    pagination: pagination ? { ...pagination, last: pagination.last ?? pagination.current } : null,
  }
}
