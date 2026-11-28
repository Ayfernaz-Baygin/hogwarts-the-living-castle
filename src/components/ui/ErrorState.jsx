import Button from './Button'

// API hata verdiğinde gösterilir. onRetry verilirse "Try Again" butonu çıkar.
function ErrorState({ title = 'The Owl Never Arrived', message, onRetry }) {
  return (
    <div role="alert" className="panel mx-auto max-w-lg px-6 py-12 text-center sm:px-10">
      {/* kırık asa ikonu */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        className="mx-auto h-12 w-12 text-wine"
        aria-hidden="true"
      >
        <path d="M3 21l7-7M13 11l8-8M10.5 9.5l1 3M12.5 11.5l-3-1" />
      </svg>
      <h3 className="mt-5 text-2xl text-gilded">{title}</h3>
      <p className="mt-3 text-mist">{message}</p>
      {onRetry && (
        <Button variant="ghost" onClick={onRetry} className="mt-8">
          Try Again
        </Button>
      )}
    </div>
  )
}

export default ErrorState
