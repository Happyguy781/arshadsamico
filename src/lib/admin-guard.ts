import { redirect } from '@tanstack/react-router'
import { checkAdminAuth } from '@/server/auth.functions'

export async function requireAdminPage() {
  const { authenticated } = await checkAdminAuth()
  if (!authenticated) {
    throw redirect({ to: '/admin/login' })
  }
}
