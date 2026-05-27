import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import BookingForm from '../components/booking/BookingForm'
import ErrorState from '../components/ui/ErrorState'
import LoadingState from '../components/ui/LoadingState'
import { isSupabaseConfigured } from '../lib/supabaseClient'
import { getPackages } from '../services/packageService'

function BookingPage() {
  const location = useLocation()
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadPackages() {
      const { data, error: fetchError } = await getPackages()

      if (!isMounted) return

      if (fetchError) {
        setError(fetchError.message ?? 'Failed to load packages.')
        setPackages([])
      } else {
        setPackages(data)
        setError('')
      }

      setLoading(false)
    }

    loadPackages()

    return () => {
      isMounted = false
    }
  }, [])

  const loadPackages = async () => {
    setLoading(true)
    setError('')

    const { data, error: fetchError } = await getPackages()

    if (fetchError) {
      setError(fetchError.message ?? 'Failed to load packages.')
      setPackages([])
    } else {
      setPackages(data)
      setError('')
    }

    setLoading(false)
  }

  return (
    <section className="space-y-8">
      <header className="glass-panel space-y-2 p-8">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Book an Appointment
        </h2>
        <p className="max-w-2xl text-base text-slate-700 dark:text-slate-300">
          Your booking is saved to the Supabase <code className="font-mono">bookings</code> table
          with your name, phone, vehicle, package, date, and time.
        </p>
      </header>

      {!isSupabaseConfigured && (
        <div className="glass-panel border-amber-300/50 p-4 text-sm text-amber-900 dark:text-amber-100">
          Supabase keys are missing. Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in your{' '}
          <code className="font-mono">.env</code> file to enable live bookings.
        </div>
      )}

      {loading && <LoadingState message="Loading packages for booking..." />}

      {!loading && error && packages.length === 0 && (
        <ErrorState message={error} onRetry={loadPackages} />
      )}

      {!loading && packages.length > 0 && (
        <div className="glass-panel mx-auto w-full max-w-3xl p-5 transition-all duration-300 hover:shadow-xl sm:p-8">
          {error && (
            <p className="mb-4 rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-900 dark:text-amber-100">
              {error}
            </p>
          )}
          <BookingForm
            packages={packages}
            packagesLoading={false}
            initialPackageId={location.state?.packageId}
          />
        </div>
      )}
    </section>
  )
}

export default BookingPage
