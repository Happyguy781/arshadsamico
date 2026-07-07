import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { requireAdminPage } from '@/lib/admin-guard'
import { getSettings, updateSettings } from '@/server/settings.functions'
import { AdminShell } from '@/components/admin/AdminShell'

export const Route = createFileRoute('/admin/settings')({
  component: AdminSettings,
  beforeLoad: () => requireAdminPage(),
  loader: () => getSettings(),
})

function AdminSettings() {
  const settings = Route.useLoaderData()
  const router = useRouter()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSaved(false)
    const form = new FormData(e.currentTarget)
    try {
      await updateSettings({
        data: {
          siteName: String(form.get('siteName')),
          tagline: String(form.get('tagline')),
          contactInfo: String(form.get('contactInfo')),
          contactPhone: String(form.get('contactPhone')),
          contactEmail: String(form.get('contactEmail')),
          contactAddress: String(form.get('contactAddress')),
        },
      })
      setSaved(true)
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings')
    }
  }

  return (
    <AdminShell>
      <h1 className="text-3xl mb-8" style={{ fontFamily: 'Fraunces, serif' }}>
        Site Settings
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white/5 border border-white/10 rounded-2xl p-6 grid gap-4 max-w-xl"
      >
        <div>
          <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">
            Company Name
          </label>
          <input name="siteName" required defaultValue={settings.siteName} className="admin-input" />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">Tagline</label>
          <input name="tagline" defaultValue={settings.tagline} className="admin-input" />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">
            Contact Page Description
          </label>
          <textarea
            name="contactInfo"
            rows={4}
            defaultValue={settings.contactInfo}
            className="admin-input"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">Phone</label>
          <input name="contactPhone" defaultValue={settings.contactPhone} className="admin-input" />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">Email</label>
          <input name="contactEmail" defaultValue={settings.contactEmail} className="admin-input" />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">Address</label>
          <input name="contactAddress" defaultValue={settings.contactAddress} className="admin-input" />
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}
        {saved && <p className="text-sm text-emerald-400">Settings saved.</p>}

        <button
          type="submit"
          className="px-6 py-2.5 rounded-full bg-[var(--gold-light)] text-[var(--navy)] text-sm font-semibold uppercase tracking-wider w-fit"
        >
          Save Settings
        </button>
      </form>
    </AdminShell>
  )
}
