import Ornament from './Ornament'

// Bölüm başlığı: küçük üst yazı (eyebrow) + büyük başlık + açıklama
// as: başlık etiketi — sayfanın ana başlığıysa "h1", bölüm başlığıysa "h2" (varsayılan)
function SectionHeading({ eyebrow, title, as: Heading = 'h2', children }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      {eyebrow && (
        <p className="font-display text-xs uppercase tracking-[0.35em] text-gold/80">{eyebrow}</p>
      )}
      <Heading className="mt-3 text-3xl font-semibold text-gilded sm:text-4xl">{title}</Heading>
      <Ornament className="my-5" />
      {children && <p className="text-mist">{children}</p>}
    </div>
  )
}

export default SectionHeading
