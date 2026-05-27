import { useEffect, useMemo, useState } from 'react'
import { FiCalendar, FiInbox } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import ErrorState from '../components/ui/ErrorState'
import LoadingState from '../components/ui/LoadingState'
import { isSupabaseConfigured } from '../lib/supabaseClient'
import { getBookings } from '../services/bookingService'
import { getPackages } from '../services/packageService'
import { getSavedCustomerName, saveCustomerName } from '../utils/bookingStorage'

const statusConfig = {
  pending: {
    label: 'Pending',
    className:
      'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
  },
  completed: {
    label: 'Completed',
    className: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  },
}

function normalizeStatus(status) {
  const value = status?.toLowerCase().replace(/\s+/g, '_') ?? 'pending'

  if (value === 'completed') return 'completed'
  if (value === 'confirmed' || value === 'in_progress') return 'in_progress'
  if (value === 'pending') return 'pending'

  return 'pending'
}

function formatTime(timeValue) {
  if (!timeValue) return ''
  return timeValue.slice(0, 5)
}

function formatAppointmentDate(dateStr) {
  if (!dateStr) return ''

  const date = new Date(`${dateStr}T12:00:00`)
  if (Number.isNaN(date.getTime())) return dateStr

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

function StatusBadge({ status }) {
  const key = normalizeStatus(status)
  const config = statusConfig[key] ?? statusConfig.pending

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-sm ${config.className}`}
    >
      {config.label}
    </span>
  )
}

function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="glass-panel flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 rounded-2xl border border-white/50 bg-white/40 p-4 dark:border-slate-800/50 dark:bg-slate-900/40">
        <Icon className="h-9 w-9 text-slate-400 dark:text-slate-500" aria-hidden="true" />
      </div>
      <p className="text-base font-medium text-slate-800 dark:text-slate-200">{title}</p>
      <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-400">{description}</p>
      {action}
    </div>
  )
}

function BookingCard({ booking, packageName }) {
  const formattedDate = formatAppointmentDate(booking.appointment_date)

  return (
    <article className="glass-panel flex flex-col gap-4 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          {packageName}
        </h3>
        <p className="text-sm text-slate-700 dark:text-slate-300">
          {booking.car_model} · {booking.customer_name}
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {booking.phone}
        </p>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {formattedDate}
          <span className="font-normal text-slate-500 dark:text-slate-400">
            {' '}
            at {formatTime(booking.appointment_time)}
          </span>
        </p>
      </div>
      <StatusBadge status={booking.status} />
    </article>
  )
}

function BookingSection({ title, subtitle, bookings, packageMap }) {
  if (!bookings.length) {
    return (
      <section className="space-y-4">
        <div className="space-y-1">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
        </div>
        <EmptyState
          icon={FiCalendar}
          title="No bookings here yet"
          description="When you schedule a wash, upcoming and past visits will appear in this section."
        />
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
      </div>
      <div className="grid gap-4">
        {bookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            packageName={packageMap[booking.service_id] ?? booking.service_id}
          />
        ))}
      </div>
    </section>
  )
}

function MyBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [packageMap, setPackageMap] = useState({})
  const [customerFilter, setCustomerFilter] = useState(getSavedCustomerName)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadData() {
      setLoading(true)

      const [bookingsResult, packagesResult] = await Promise.all([
        getBookings(customerFilter),
        getPackages(),
      ])

      if (!isMounted) return

      if (bookingsResult.error) {
        setError(bookingsResult.error.message ?? 'Unable to load bookings.')
        setBookings([])
      } else {
        setBookings(bookingsResult.data)
        setError('')
      }

      const map = {}
      packagesResult.data.forEach((pkg) => {
        map[pkg.serviceId] = pkg.name
        if (pkg.slug) map[pkg.slug] = pkg.name
        map[String(pkg.id)] = pkg.name
      })
      setPackageMap(map)

      setLoading(false)
    }

    loadData()

    return () => {
      isMounted = false
    }
  }, [customerFilter])

  const loadBookings = async () => {
    setLoading(true)
    setError('')

    const { data, error: fetchError } = await getBookings(customerFilter)

    if (fetchError) {
      setError(fetchError.message ?? 'Unable to load bookings.')
      setBookings([])
    } else {
      setBookings(data)
      setError('')
    }

    setLoading(false)
  }

  const { upcoming, past } = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const upcomingList = []
    const pastList = []

    bookings.forEach((booking) => {
      const appointmentDate = new Date(`${booking.appointment_date}T00:00:00`)
      const isPast =
        appointmentDate < today || booking.status?.toLowerCase() === 'completed'

      if (isPast) {
        pastList.push(booking)
      } else {
        upcomingList.push(booking)
      }
    })

    return { upcoming: upcomingList, past: pastList }
  }, [bookings])

  const handleFilterSubmit = (event) => {
    event.preventDefault()
    saveCustomerName(customerFilter)
  }

  const completedCount = bookings.filter(
    (b) => normalizeStatus(b.status) === 'completed',
  ).length

  return (
    <section className="space-y-8">
      <header className="glass-panel space-y-4 p-8 transition-all duration-300 hover:shadow-xl">
        <div className="space-y-2">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            My Bookings
          </h2>
          <p className="text-base text-slate-700 dark:text-slate-300">
            Bookings loaded from Supabase. Search by name to filter your appointments.
          </p>
        </div>

        <form onSubmit={handleFilterSubmit} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={customerFilter}
            onChange={(event) => setCustomerFilter(event.target.value)}
            placeholder="Enter your full name..."
            className="glass-input sm:max-w-xs"
          />
          <button type="submit" className="glass-btn" disabled={loading}>
            Search Bookings
          </button>
        </form>

        {!isSupabaseConfigured && (
          <p className="text-sm text-amber-800 dark:text-amber-200">
            Supabase is not configured. Bookings cannot be loaded until{' '}
            <code className="font-mono">.env</code> is set up.
          </p>
        )}

        <div className="flex flex-wrap gap-4">
          {[
            { label: 'Upcoming', value: upcoming.length },
            { label: 'Completed', value: completedCount },
            { label: 'Total', value: bookings.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/50 bg-white/40 px-5 py-3 backdrop-blur-2xl transition-all duration-300 hover:shadow-lg dark:border-slate-800/50 dark:bg-slate-900/40"
            >
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </header>

      {loading && <LoadingState message="Loading your bookings..." />}

      {!loading && error && <ErrorState message={error} onRetry={loadBookings} />}

      {!loading && !error && bookings.length === 0 && (
        <EmptyState
          icon={FiInbox}
          title={
            customerFilter
              ? `No bookings found for "${customerFilter}"`
              : 'No bookings yet'
          }
          description="Book your first car wash appointment and it will show up here automatically."
          action={
            <Link to="/book" className="glass-btn-primary mt-6">
              Book a Service
            </Link>
          }
        />
      )}

      {!loading && !error && bookings.length > 0 && (
        <>
          <BookingSection
            title="Upcoming"
            subtitle="Scheduled appointments"
            bookings={upcoming}
            packageMap={packageMap}
          />
          <BookingSection
            title="Past"
            subtitle="Completed and earlier appointments"
            bookings={past}
            packageMap={packageMap}
          />
        </>
      )}
    </section>
  )
}

export default MyBookingsPage
