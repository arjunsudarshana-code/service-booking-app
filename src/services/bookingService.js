import { supabase } from '../lib/supabaseClient'

const TABLE_NAME = 'bookings'

export async function createBooking(bookingPayload) {
  if (!supabase) {
    return {
      data: null,
      error: new Error('Supabase is not configured. Add env keys to continue.'),
    }
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert({
      customer_name: bookingPayload.customer_name,
      phone: bookingPayload.phone,
      car_model: bookingPayload.car_model,
      service_id: bookingPayload.service_id,
      appointment_date: bookingPayload.appointment_date,
      appointment_time: bookingPayload.appointment_time,
    })
    .select()
    .single()

  return { data, error }
}

export async function getBookings(customerName) {
  if (!supabase) {
    return {
      data: [],
      error: new Error('Supabase is not configured. Add env keys to continue.'),
    }
  }

  let query = supabase
    .from(TABLE_NAME)
    .select('*')
    .order('appointment_date', { ascending: false })
    .order('appointment_time', { ascending: false })

  if (customerName?.trim()) {
    query = query.ilike('customer_name', `%${customerName.trim()}%`)
  }

  const { data, error } = await query

  return { data: data ?? [], error }
}
