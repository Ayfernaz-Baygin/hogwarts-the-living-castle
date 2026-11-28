import PageTransition from '../components/layout/PageTransition'
import Ornament from '../components/ui/Ornament'
import Button from '../components/ui/Button'

// Henüz hazırlanmamış sayfalar için geçici sayfa.
// title ve description prop olarak gelir → aynı bileşen birçok sayfada kullanılır.
function ComingSoon({ title, description = 'This chamber of the castle is still being enchanted…' }) {
  return (
    <PageTransition>
      <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
        <p className="font-display text-xs uppercase tracking-[0.35em] text-gold/80">Coming Soon</p>
        <h1 className="mt-4 text-4xl font-bold text-gilded sm:text-5xl">{title}</h1>
        <Ornament className="my-6" />
        <p className="italic text-mist">{description}</p>
        <Button to="/" variant="ghost" className="mt-10">
          Return to the Great Hall
        </Button>
      </section>
    </PageTransition>
  )
}

export default ComingSoon
