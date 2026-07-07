import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { db } from '../../db/index.js'
import { settings } from '../../db/schema.js'
import { requireAdmin } from './auth.server.js'

export const DEFAULT_SETTINGS = {
  siteName: 'Arshad Sami Co',
  tagline: 'Finest Quality',
  contactInfo: 'Get in touch with us for any inquiries about our products.',
  contactPhone: '',
  contactEmail: '',
  contactAddress: '',
}

export type SiteSettings = typeof DEFAULT_SETTINGS

export const getSettings = createServerFn({ method: 'GET' }).handler(async () => {
  const rows = await db.select().from(settings)
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]))
  return { ...DEFAULT_SETTINGS, ...map } as SiteSettings
})

const SettingsInput = z.object({
  siteName: z.string().min(1),
  tagline: z.string().default(''),
  contactInfo: z.string().default(''),
  contactPhone: z.string().default(''),
  contactEmail: z.string().default(''),
  contactAddress: z.string().default(''),
})

export const updateSettings = createServerFn({ method: 'POST' })
  .inputValidator(SettingsInput)
  .handler(async ({ data }) => {
    await requireAdmin()
    for (const [key, value] of Object.entries(data)) {
      await db
        .insert(settings)
        .values({ key, value })
        .onConflictDoUpdate({ target: settings.key, set: { value } })
    }
    return data
  })
