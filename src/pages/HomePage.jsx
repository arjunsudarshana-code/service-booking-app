import { FiMoon, FiSun } from 'react-icons/fi'
import { Link } from 'react-router-dom'

const glass =
  'bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl border border-white/50 dark:border-slate-800/50'

function HomePage({ theme, toggleTheme }) {
  return (
    <section className="space-y-8">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className={`${glass} inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-800 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl dark:text-white`}
        >
          {theme === 'dark' ? <FiSun className="text-lg" /> : <FiMoon className="text-lg" />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>

      <div className={`${glass} rounded-3xl p-8 shadow-2xl sm:p-10`}>
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-600 dark:text-blue-300">
          Fast. Trusted. Convenient.
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
          Keep your car spotless with easy online booking.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700 dark:text-slate-300">
          Book car wash and detailing appointments in minutes. Manage your schedule
          and service history from one premium dashboard.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/book" className="glass-btn-primary">
            Book a Service
          </Link>
          <Link to="/services" className="glass-btn">
            View Packages
          </Link>
          <Link to="/my-bookings" className="glass-btn">
            My Bookings
          </Link>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            title: 'Real-time Booking',
            text: 'Instant confirmation and live status updates.',
            to: '/book',
          },
          {
            title: 'Service Packages',
            text: 'Flexible plans tailored to every vehicle type.',
            to: '/services',
          },
          {
            title: 'Booking History',
            text: 'Track upcoming visits and past appointments.',
            to: '/my-bookings',
          },
        ].map((feature) => (
          <Link
            key={feature.title}
            to={feature.to}
            className={`${glass} block rounded-2xl p-6 shadow-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl`}
          >
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              {feature.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {feature.text}
            </p>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default HomePage
