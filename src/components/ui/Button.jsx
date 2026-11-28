import { Link } from 'react-router-dom'

// Buton stilleri — variant prop'u ile seçilir
const variants = {
  primary:
    'bg-linear-to-b from-gold-light to-gold text-ink shadow-[0_0_24px_-6px_var(--glow-soft)] hover:shadow-[0_0_32px_-4px_var(--glow-strong)]',
  ghost: 'border border-gold/40 text-gold-light hover:border-gold/80 hover:bg-gold/10',
}

// Kullanım:
//   <Button to="/characters">Enter</Button>          → sayfa linki
//   <Button variant="ghost" onClick={...}>Tıkla</Button> → normal buton
function Button({ to, variant = 'primary', className = '', children, ...rest }) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 font-display text-sm font-semibold uppercase tracking-[0.2em] transition duration-300 ${variants[variant]} ${className}`

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }

  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  )
}

export default Button
