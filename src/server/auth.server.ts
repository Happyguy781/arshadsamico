import { getCookie } from '@tanstack/react-start/server'

const SESSION_COOKIE = 'as_admin_session'
const SESSION_VALUE = 'authenticated-arshad-sami-co'

export async function requireAdmin() {
  const cookie = getCookie(SESSION_COOKIE)
  if (cookie !== SESSION_VALUE) {
    throw new Error('Unauthorized')
  }
}
