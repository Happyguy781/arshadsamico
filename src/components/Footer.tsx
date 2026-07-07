import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getSettings, DEFAULT_SETTINGS } from '@/server/settings.functions'

export function Footer() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const year = 2026

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])

  return (
    <footer className="border-t border-[var(--line)] mt-24 bg-[var(--cream-dark)]">
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-14 grid gap-10 md:grid-cols-3 font-body">
        <div>
          <div className="text-2xl mb-2" style={{ fontFamily: 'Fraunces, serif' }}>
            {settings.siteName}
          </div>
          <p className="text-sm text-[var(--ink)]/70 max-w-xs">{settings.tagline}</p>
        </div>
        <div className="text-sm text-[var(--ink)]/70 space-y-1">
          <div className="uppercase tracking-widest text-[11px] text-[var(--gold)] mb-2">Navigate</div>
          <Link to="/" className="block hover:text-[var(--gold)] w-fit">
            Shop
          </Link>
          <Link to="/contact" className="block hover:text-[var(--gold)] w-fit">
            Contact
          </Link>
          <Link to="/admin/login" className="block hover:text-[var(--gold)] w-fit">
            Admin
          </Link>
        </div>
        <div className="text-sm text-[var(--ink)]/70 space-y-1">
          <div className="uppercase tracking-widest text-[11px] text-[var(--gold)] mb-2">Reach Us</div>
          {settings.contactPhone && <div>{settings.contactPhone}</div>}
          {settings.contactEmail && <div>{settings.contactEmail}</div>}
          {settings.contactAddress && <div>{settings.contactAddress}</div>}
        </div>
      </div>
      <div className="border-t border-[var(--line)] py-4 text-center text-xs font-body text-[var(--ink)]/50">
        &copy; {year} {settings.siteName}. All rights reserved.
      </div>
    </footer>
  )
}
