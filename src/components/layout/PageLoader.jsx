// Suspense yedeği (fallback): bir sayfanın KODU indirilirken gösterilir.
// Not: Bu, API verisinin yüklenmesi değildir — veri yüklemesini sayfaların
// kendi iskeletleri (SkeletonGrid vb.) gösterir. Burası yalnızca birkaç yüz ms görünür.
// Mevcut .candle stillerini yeniden kullanır; "hareketi azalt" açıksa alevler durur (index.css).
const candles = [
  { scale: 0.7, delay: '-1s' },
  { scale: 1, delay: '0s' },
  { scale: 0.7, delay: '-2s' },
]

function PageLoader() {
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-8 px-4">
      <div aria-hidden="true" className="flex items-end gap-6">
        {candles.map((candle, index) => (
          <span
            key={index}
            className="candle relative"
            style={{ '--scale': candle.scale, animationDuration: '6s', animationDelay: candle.delay }}
          >
            <span className="candle-flame" />
            <span className="candle-body" />
          </span>
        ))}
      </div>
      <p className="font-display text-xs uppercase tracking-[0.3em] text-mist">Lighting the corridor…</p>
    </div>
  )
}

export default PageLoader
