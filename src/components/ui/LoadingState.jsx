function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="glass-panel flex flex-col items-center justify-center gap-3 p-10 text-center">
      <div
        className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent dark:border-blue-400"
        aria-hidden="true"
      />
      <p className="text-sm text-slate-700 dark:text-slate-300">{message}</p>
    </div>
  )
}

export default LoadingState
