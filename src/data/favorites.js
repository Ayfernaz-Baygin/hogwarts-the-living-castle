// Favori kayıtlarının yapısı ve yardımcı fonksiyonları.
//
// Her favori aynı şekle sahiptir:
//   { id, type, name, slug, image, metadata }
//   id       → API'nin kalıcı kimliği (UUID). type + id birlikte benzersizdir.
//   type     → 'character' | 'spell' | 'potion' | 'book'
//   metadata → yalnızca o türün KARTINI çizmek için gereken birkaç alan
// API cevabının tamamını değil, sadece bu alanları saklıyoruz (localStorage küçük kalır).

export const FAVORITE_TYPES = ['character', 'spell', 'potion', 'book']

// API kaydı → favori kaydı
export function toFavorite(type, item) {
  const base = { id: item.id, type, slug: item.slug ?? null }

  if (type === 'character') {
    return {
      ...base,
      name: item.name,
      image: item.image ?? null,
      metadata: { house: item.house ?? null, species: item.species ?? null },
    }
  }
  if (type === 'spell') {
    return {
      ...base,
      name: item.name,
      image: null, // büyü kartı görsel kullanmıyor
      metadata: {
        incantation: item.incantation ?? null,
        category: item.category ?? null,
        effect: item.effect ?? null,
        light: item.light ?? null,
      },
    }
  }
  if (type === 'potion') {
    return {
      ...base,
      name: item.name,
      image: null, // iksir kartı şişeyi characteristics'ten çiziyor
      metadata: {
        characteristics: item.characteristics ?? null,
        difficulty: item.difficulty ?? null,
        effect: item.effect ?? null,
        ingredients: item.ingredients ?? null,
      },
    }
  }
  if (type === 'book') {
    return {
      ...base,
      name: item.title,
      image: item.cover ?? null,
      metadata: {
        release_date: item.release_date ?? null,
        pages: item.pages ?? null,
        summary: item.summary ?? null,
      },
    }
  }
  return null
}

// Favori kaydı → mevcut kartların beklediği nesne (CharacterCard, SpellCard, ...)
export function fromFavorite(favorite) {
  if (favorite.type === 'book') {
    return { id: favorite.id, slug: favorite.slug, title: favorite.name, cover: favorite.image, ...favorite.metadata }
  }
  return { id: favorite.id, slug: favorite.slug, name: favorite.name, image: favorite.image, ...favorite.metadata }
}

// localStorage'dan okunan bir kaydın kullanılabilir olup olmadığını kontrol eder
export function isValidFavorite(favorite) {
  return (
    favorite !== null &&
    typeof favorite === 'object' &&
    typeof favorite.id === 'string' &&
    FAVORITE_TYPES.includes(favorite.type) &&
    typeof favorite.name === 'string'
  )
}

// Favoriden gidilecek sayfa.
// Büyü ve iksirlerin detay sayfası yok → liste sayfasında adıyla aranmış hali açılır.
export function favoriteLink(favorite) {
  const name = encodeURIComponent(favorite.name)
  if (favorite.type === 'character') return `/characters/${favorite.slug ?? favorite.id}`
  if (favorite.type === 'book') return `/books/${favorite.slug ?? favorite.id}`
  if (favorite.type === 'spell') return `/spells?search=${name}`
  return `/potions?search=${name}`
}
