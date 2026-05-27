const CUSTOMER_KEY = 'sparklewash_customer_name'

export function saveCustomerName(name) {
  if (name?.trim()) {
    localStorage.setItem(CUSTOMER_KEY, name.trim())
  }
}

export function getSavedCustomerName() {
  return localStorage.getItem(CUSTOMER_KEY) ?? ''
}
