// Kullanıcı uygulama içinde başka bir sayfadan mı geldi?
// Sayfa ilk açıldığında (ya da yenilendiğinde) false; ilk route değişiminden sonra hep true.
// Layout her render'da noteRoute(pathname) çağırır; sayfalar cameFromAnotherPage() ile sorar.
// (Örn. Potions açılış ritüeli yalnızca başka bir sayfadan gelince oynar.)
const startPath = typeof window === 'undefined' ? '/' : window.location.pathname
let navigated = false

export function noteRoute(pathname) {
  if (pathname !== startPath) navigated = true
}

export function cameFromAnotherPage() {
  return navigated
}
