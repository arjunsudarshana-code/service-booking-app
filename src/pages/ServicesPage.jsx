import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ErrorState from '../components/ui/ErrorState'
import LoadingState from '../components/ui/LoadingState'
import { isSupabaseConfigured } from '../lib/supabaseClient'
import { getPackages } from '../services/packageService'

function ServicesPage() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadPackages() {
      const { data, error: fetchError } = await getPackages()

      if (!isMounted) return

      if (fetchError) {
        setError(fetchError.message ?? 'Failed to load packages from Supabase.')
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
      setError(fetchError.message ?? 'Failed to load packages from Supabase.')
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
          Service Packages
        </h2>
        <p className="max-w-2xl text-base text-slate-700 dark:text-slate-300">
          Live pricing from your Supabase <code className="font-mono">packages</code> table.
          Select a plan to book instantly.
        </p>
        {!isSupabaseConfigured && (
          <p className="text-sm text-amber-800 dark:text-amber-200">
            Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to your{' '}
            <code className="font-mono">.env</code> file.
          </p>
        )}
      </header>

      {loading && <LoadingState message="Fetching packages from Supabase..." />}

      {!loading && error && <ErrorState message={error} onRetry={loadPackages} />}

      {!loading && !error && packages.length === 0 && (
        <ErrorState
          message="No packages found. Insert rows into the packages table in Supabase."
          onRetry={loadPackages}
        />
      )}

      {!loading && !error && packages.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((service) => (
            <article
              key={service.id}
              className="glass-interactive relative flex flex-col p-8"
            >
              {service.popular && (
                <span className="absolute right-4 top-4 rounded-full border border-blue-400/40 bg-blue-600/90 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur-xl">
                  Popular
                </span>
              )}
              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-blue-600 dark:text-blue-300">
                {service.tier}
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                {service.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {service.description}
              </p>
              <p className="mt-6 text-4xl font-bold text-slate-900 dark:text-white">
                Rs. {service.price}
                <span className="ml-1 text-sm font-normal text-slate-600 dark:text-slate-400">
                  / visit
                </span>
              </p>
              {service.duration && (
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Duration: {service.duration}
                </p>
              )}
              {service.features.length > 0 && (
                <ul className="mt-6 flex-1 space-y-3">
                  {service.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm text-slate-800 dark:text-slate-200"
                    >
                      <span className="mt-0.5 text-blue-600 dark:text-blue-400">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to="/book"
                state={{ packageId: service.serviceId }}
                className="glass-btn-primary mt-8 w-full"
              >
                Select Package
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default ServicesPage
