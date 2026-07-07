import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { logoutAdmin } from '@/server/auth.functions'

const links = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Order Matrix' },
  { to: '/admin/cashflow', label: 'Cash Flow' },
  { to: '/admin/settings', label: 'Site Settings' },
] as const

export function AdminShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  async function handleLogout() {
    await logoutAdmin()
    navigate({ to: '/admin/login' })
  }

  return (
    <div className="min-h-screen bg-[var(--navy)] text-[var(--cream)] font-body">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row">
        <aside className="md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-white/10 p-6">
          <div className="text-xl mb-1" style={{ fontFamily: 'Fraunces, serif' }}>
            Arshad Sami Co
          </div>
          <div className="text-[10px] uppercase tracking-widest text-[var(--gold-light)] mb-8">
            Admin Portal
          </div>
          <nav className="flex md:flex-col gap-1 flex-wrap">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                  pathname === l.to ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5'
                }`}
              >
                {l.label}
              </Link>
            ))}
            <button
              onClick={handleLogout}
              className="mt-4 px-3 py-2 rounded-lg text-sm text-left text-white/60 hover:bg-white/5 hover:text-white"
            >
              Log Out
            </button>
          </nav>
        </aside>
        <div className="flex-1 p-6 md:p-10">{children}</div>
      </div>
    </div>
  )
}
