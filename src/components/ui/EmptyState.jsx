import Button from './Button'

// Sonuç bulunamadığında gösterilir. actionLabel + onAction verilirse buton çıkar.
function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <div className="panel mx-auto max-w-lg px-6 py-12 text-center sm:px-10">
      {/* boş çerçeve ikonu */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        className="mx-auto h-12 w-12 text-gold/60"
        aria-hidden="true"
      >
        <rect x="5" y="3" width="14" height="18" rx="7" />
        <path d="M12 9v4M12 16v.5" strokeLinecap="round" />
      </svg>
      <h3 className="mt-5 text-2xl text-gilded">{title}</h3>
      <p className="mt-3 text-mist">{message}</p>
      {actionLabel && onAction && (
        <Button variant="ghost" onClick={onAction} className="mt-8">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export default EmptyState
