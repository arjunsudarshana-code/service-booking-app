import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createBooking } from '../../services/bookingService'
import { saveCustomerName } from '../../utils/bookingStorage'
import { validateBookingForm } from '../../utils/validation'

const labelClass = 'block text-sm font-medium text-slate-800 dark:text-white'
const fieldClass = 'flex min-h-[4.5rem] flex-col justify-start space-y-2'

function resolveServiceId(packages, serviceRef) {
  if (!packages.length) return ''
  if (!serviceRef) return packages[0].serviceId

  const match = packages.find(
    (pkg) =>
      pkg.serviceId === serviceRef ||
      pkg.slug === serviceRef ||
      String(pkg.id) === String(serviceRef),
  )

  return match?.serviceId ?? packages[0].serviceId
}

function getInitialForm(packages, serviceRef) {
  return {
    customer_name: '',
    phone: '',
    car_model: '',
    service_id: resolveServiceId(packages, serviceRef),
    appointment_date: '',
    appointment_time: '',
  }
}

function FieldError({ message }) {
  if (!message) return null
  return <p className="text-xs text-red-600 dark:text-red-300">{message}</p>
}

function BookingForm({ packages, packagesLoading, initialPackageId }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(() => getInitialForm(packages, initialPackageId))
  const [fieldErrors, setFieldErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const selectedPackage = useMemo(
    () => packages.find((pkg) => pkg.serviceId === form.service_id),
    [packages, form.service_id],
  )

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFeedback({ type: '', message: '' })

    const validation = validateBookingForm(form)
    if (!validation.isValid) {
      setFieldErrors(validation.errors)
      return
    }

    setIsSubmitting(true)

    const { error } = await createBooking({
      customer_name: form.customer_name.trim(),
      phone: form.phone.trim(),
      car_model: form.car_model.trim(),
      service_id: form.service_id,
      appointment_date: form.appointment_date,
      appointment_time: form.appointment_time,
    })

    if (error) {
      setFeedback({
        type: 'error',
        message: error.message ?? 'Unable to create booking. Please try again.',
      })
      setIsSubmitting(false)
      return
    }

    saveCustomerName(form.customer_name)
    setFeedback({
      type: 'success',
      message: 'Booking submitted successfully! Redirecting to your bookings...',
    })
    setForm(getInitialForm(packages))
    setIsSubmitting(false)

    setTimeout(() => {
      navigate('/my-bookings')
    }, 1200)
  }

  if (packagesLoading) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        <p className="text-sm text-slate-700 dark:text-slate-300">Loading packages...</p>
      </div>
    )
  }

  if (!packages.length) {
    return (
      <p className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
        No packages available. Add rows to the <code className="font-mono">packages</code> table in
        Supabase.
      </p>
    )
  }

  return (
    <form className="booking-form space-y-8" onSubmit={handleSubmit} noValidate>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <label className={fieldClass}>
          <span className={labelClass}>Full Name</span>
          <input
            name="customer_name"
            value={form.customer_name}
            onChange={handleChange}
            placeholder="John Doe"
            className="glass-input"
            disabled={isSubmitting}
          />
          <FieldError message={fieldErrors.customer_name} />
        </label>

        <label className={fieldClass}>
          <span className={labelClass}>Phone</span>
          <input
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+94 77 123 4567"
            className="glass-input"
            disabled={isSubmitting}
          />
          <FieldError message={fieldErrors.phone} />
        </label>

        <label className={fieldClass}>
          <span className={labelClass}>Vehicle Type</span>
          <input
            name="car_model"
            value={form.car_model}
            onChange={handleChange}
            placeholder="Sedan, SUV, Hatchback..."
            className="glass-input"
            disabled={isSubmitting}
          />
          <FieldError message={fieldErrors.car_model} />
        </label>

        <label className={`${fieldClass} sm:col-span-2`}>
          <span className={labelClass}>Package</span>
          <select
            name="service_id"
            value={form.service_id}
            onChange={handleChange}
            className="glass-input"
            disabled={isSubmitting}
          >
            {packages.map((pkg) => (
              <option value={pkg.serviceId} key={pkg.serviceId}>
                {pkg.tier} — {pkg.name} (Rs. {pkg.price})
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.service_id} />
        </label>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white/50 p-4 shadow-sm backdrop-blur-md dark:border-slate-700/50 dark:bg-slate-800/30 dark:shadow-none sm:p-6">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-slate-600 dark:text-slate-400">
          Appointment Schedule
        </p>
        <div className="grid grid-cols-2 gap-4">
          <label className={`${fieldClass} min-w-0`}>
            <span className={labelClass}>Date</span>
            <input
              type="date"
              name="appointment_date"
              value={form.appointment_date}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="glass-input"
              disabled={isSubmitting}
            />
            <FieldError message={fieldErrors.appointment_date} />
          </label>

          <label className={`${fieldClass} min-w-0`}>
            <span className={labelClass}>Time</span>
            <input
              type="time"
              name="appointment_time"
              value={form.appointment_time}
              onChange={handleChange}
              className="glass-input"
              disabled={isSubmitting}
            />
            <FieldError message={fieldErrors.appointment_time} />
          </label>
        </div>
      </div>

      {selectedPackage && (
        <div className="rounded-xl border border-slate-200 bg-white/70 p-4 text-sm shadow-sm dark:border-slate-700/50 dark:bg-slate-800/50 dark:shadow-none">
          <p className="font-semibold text-slate-900 dark:text-white">
            {selectedPackage.name}
          </p>
          <p className="mt-1 text-slate-700 dark:text-slate-300">
            Duration: {selectedPackage.duration} · Rs. {selectedPackage.price}
          </p>
        </div>
      )}

      {feedback.message && (
        <p
          className={`rounded-xl border px-4 py-3 text-sm backdrop-blur-xl ${
            feedback.type === 'error'
              ? 'border-red-400/40 bg-red-500/15 text-red-800 dark:text-red-200'
              : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
          }`}
        >
          {feedback.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="glass-btn-primary w-full sm:w-auto"
      >
        {isSubmitting ? 'Submitting...' : 'Confirm Booking'}
      </button>
    </form>
  )
}

export default BookingForm
