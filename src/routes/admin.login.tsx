import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { loginAdmin } from '@/server/auth.functions'

export const Route = createFileRoute('/admin/login')({
  component: AdminLogin,
})

function AdminLogin() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const result = await loginAdmin({ data: { password } })
    if (result.success) {
      navigate({ to: '/admin' })
    } else {
      setError(result.error ?? 'Login failed')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--navy)] font-body px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white/5 border border-white/10 rounded-2xl p-10 text-[var(--cream)]"
      >
        <div className="text-2xl mb-1" style={{ fontFamily: 'Fraunces, serif' }}>
          Arshad Sami Co
        </div>
        <p className="text-[11px] uppercase tracking-widest text-[var(--gold-light)] mb-8">
          Admin Portal
        </p>

        <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">
          Password
        </label>
        <input
          type="password"
          required
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-6 px-4 py-2.5 rounded-lg border border-white/15 bg-white/5 text-white focus:outline-none focus:border-[var(--gold-light)]"
        />

        {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full px-6 py-3 rounded-full bg-[var(--gold-light)] text-[var(--navy)] text-sm uppercase tracking-wider font-semibold disabled:opacity-60"
        >
          {loading ? 'Verifying...' : 'Enter Portal'}
        </button>
      </form>
    </div>
  )
}
