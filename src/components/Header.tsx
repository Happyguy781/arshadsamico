import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getSettings, DEFAULT_SETTINGS } from '@/server/settings.functions'

export function Header() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--cream)]/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-6 md:px-10 flex items-center justify-between h-20">
        <Link to="/" className="flex items-baseline gap-3 group">
          <span className="text-2xl md:text-3xl tracking-tight" style={{ fontWeight: 500 }}>
            {settings.siteName}
          </span>
          <span className="hidden sm:inline font-body text-[11px] uppercase tracking-[0.25em] text-[var(--gold)]">
            {settings.tagline}
          </span>
        </Link>
        <nav className="font-body flex items-center gap-8 text-sm uppercase tracking-wider">
          <Link to="/" className="hover:text-[var(--gold)] transition-colors">
            Shop
          </Link>
          <Link to="/contact" className="hover:text-[var(--gold)] transition-colors">
            Contact
          </Link>
        </nav>
      </div>
    </header>
  )
}
