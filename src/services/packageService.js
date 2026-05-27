import { supabase } from '../lib/supabaseClient'

function mapPackage(row) {
  const serviceId = row.slug ?? String(row.id)

  return {
    id: row.id,
    slug: serviceId,
    serviceId,
    tier: row.tier ?? row.name,
    name: row.name,
    description: row.description ?? '',
    price: row.price,
    duration: row.duration ?? '',
    features: Array.isArray(row.features) ? row.features : [],
    popular: Boolean(row.is_popular),
  }
}

export async function getPackages() {
  if (!supabase) {
    return {
      data: [],
      error: new Error('Supabase is not configured. Add env keys to continue.'),
    }
  }

  const { data, error } = await supabase
    .from('packages')
    .select('*')
    .order('id', { ascending: true })

  if (error) {
    return { data: [], error }
  }

  return {
    data: (data ?? []).map(mapPackage),
    error: null,
  }
}
