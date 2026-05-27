function ErrorState({ message, onRetry }) {
  return (
    <div className="glass-panel border-red-400/40 p-6 text-center">
      <p className="text-sm text-red-800 dark:text-red-200">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="glass-btn mt-4">
          Try Again
        </button>
      )}
    </div>
  )
}

export default ErrorState
