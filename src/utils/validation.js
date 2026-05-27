export function validateBookingForm(form) {
  const errors = {}

  const name = form.customer_name?.trim() ?? ''
  const phone = form.phone?.trim() ?? ''
  const carModel = form.car_model?.trim() ?? ''

  if (name.length < 2) {
    errors.customer_name = 'Full name must be at least 2 characters.'
  }

  if (phone.length < 7) {
    errors.phone = 'Please enter a valid phone number.'
  }

  if (carModel.length < 2) {
    errors.car_model = 'Vehicle type must be at least 2 characters.'
  }

  if (!form.service_id) {
    errors.service_id = 'Please select a package.'
  }

  if (!form.appointment_date) {
    errors.appointment_date = 'Please choose an appointment date.'
  } else {
    const selected = new Date(`${form.appointment_date}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (selected < today) {
      errors.appointment_date = 'Appointment date cannot be in the past.'
    }
  }

  if (!form.appointment_time) {
    errors.appointment_time = 'Please choose an appointment time.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}
