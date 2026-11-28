// Yükleme sırasında gösterilen "iskelet" kartlar.
// Gerçek kartlarla aynı ölçüde olduğu için veri gelince sayfa zıplamaz.
// motion-safe: "hareketi azalt" açıksa nabız animasyonu çalışmaz.
// variant: 'portrait' (karakter kartı — kemerli görsel) | 'text' (büyü kartı — yalnızca metin)
//          | 'book' (kitap kapağı — dikdörtgen kapak + başlık)
function SkeletonGrid({ count = 12, className = '', message = 'Summoning from the archives…', variant = 'portrait' }) {
  const bar = 'rounded bg-walnut/60 motion-safe:animate-pulse'

  return (
    <div role="status" aria-live="polite">
      <ul className={className} aria-hidden="true">
        {Array.from({ length: count }, (_, index) =>
          variant === 'book' ? (
            <li key={index} className="flex flex-col items-center px-5 pt-8 sm:px-7">
              <div className={`aspect-[2/3] w-full max-w-[11rem] ${bar}`} />
              <div className={`mt-8 h-2.5 w-16 ${bar}`} />
              <div className={`mt-3 h-4 w-3/4 ${bar}`} />
              <div className={`mt-2 h-2.5 w-1/2 ${bar}`} />
            </li>
          ) : variant === 'text' ? (
            <li key={index} className="panel flex flex-col items-center p-6">
              <div className="flex w-full justify-between">
                <div className={`h-2.5 w-12 ${bar}`} />
                <div className={`h-5 w-20 rounded-full ${bar}`} />
              </div>
              <div className={`mt-8 h-5 w-2/3 ${bar}`} />
              <div className={`mt-4 h-6 w-1/2 ${bar}`} />
              <div className={`mt-6 h-2.5 w-11/12 ${bar}`} />
              <div className={`mt-2 h-2.5 w-4/5 ${bar}`} />
              <div className={`mb-2 mt-8 h-3 w-1/3 ${bar}`} />
            </li>
          ) : (
            <li key={index} className="panel p-3">
              <div className={`aspect-[3/4] rounded-t-full ${bar}`} />
              <div className={`mx-auto mt-4 h-3 w-3/4 ${bar}`} />
              <div className={`mx-auto mb-1 mt-2.5 h-2.5 w-1/2 ${bar}`} />
            </li>
          ),
        )}
      </ul>
      <p className="mt-8 text-center italic text-mist">{message}</p>
    </div>
  )
}

export default SkeletonGrid
