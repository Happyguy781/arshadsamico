import { createServerFn } from '@tanstack/react-start'
import { getCookie, setCookie, deleteCookie } from '@tanstack/react-start/server'

const ADMIN_PASSWORD = 'newlaunch'
const SESSION_COOKIE = 'as_admin_session'
const SESSION_VALUE = 'authenticated-arshad-sami-co'

export const loginAdmin = createServerFn({ method: 'POST' })
  .inputValidator((data: { password: string }) => data)
  .handler(async ({ data }) => {
    if (data.password !== ADMIN_PASSWORD) {
      return { success: false, error: 'Incorrect password' }
    }
    setCookie(SESSION_COOKIE, SESSION_VALUE, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })
    return { success: true }
  })

export const logoutAdmin = createServerFn({ method: 'POST' }).handler(async () => {
  deleteCookie(SESSION_COOKIE)
  return { success: true }
})

export const checkAdminAuth = createServerFn({ method: 'GET' }).handler(async () => {
  const cookie = getCookie(SESSION_COOKIE)
  return { authenticated: cookie === SESSION_VALUE }
})
