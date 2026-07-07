import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { requireAdminPage } from '@/lib/admin-guard'
import {
  getCashAccounts,
  createCashAccount,
  updateCashAccount,
  deleteCashAccount,
} from '@/server/cash.functions'
import { AdminShell } from '@/components/admin/AdminShell'

export const Route = createFileRoute('/admin/cashflow')({
  component: AdminCashFlow,
  beforeLoad: () => requireAdminPage(),
  loader: () => getCashAccounts(),
})

type CashAccount = Awaited<ReturnType<typeof getCashAccounts>>[number]

function AdminCashFlow() {
  const accounts = Route.useLoaderData()
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<CashAccount | null>(null)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const form = new FormData(e.currentTarget)
    const payload = {
      label: String(form.get('label')),
      provider: String(form.get('provider')),
      accountNumber: String(form.get('accountNumber')),
      accountTitle: String(form.get('accountTitle')),
      balance: Number(form.get('balance')),
    }
    try {
      if (editing) {
        await updateCashAccount({ data: { ...payload, id: editing.id } })
      } else {
        await createCashAccount({ data: payload })
      }
      setShowForm(false)
      setEditing(null)
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save account')
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Remove this cash account?')) return
    await deleteCashAccount({ data: { id } })
    await router.invalidate()
  }

  const totalBalance = accounts.reduce((sum, a) => sum + Number(a.balance), 0)

  return (
    <AdminShell>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-3xl" style={{ fontFamily: 'Fraunces, serif' }}>
          Cash Flow
        </h1>
        <button
          onClick={() => {
            setEditing(null)
            setShowForm(true)
          }}
          className="px-5 py-2.5 rounded-full bg-[var(--gold-light)] text-[var(--navy)] text-sm font-semibold uppercase tracking-wider"
        >
          Add Account
        </button>
      </div>
      <p className="text-sm text-white/50 mb-8">
        Total across all accounts: Rs {totalBalance.toLocaleString()}
      </p>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-10 grid gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2 text-lg mb-1">
            {editing ? `Edit ${editing.label}` : 'New Cash Account'}
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">
              Account Label
            </label>
            <input name="label" required defaultValue={editing?.label} className="admin-input" />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">
              Provider
            </label>
            <input
              name="provider"
              required
              defaultValue={editing?.provider ?? 'JazzCash'}
              className="admin-input"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">
              Account Number
            </label>
            <input
              name="accountNumber"
              required
              defaultValue={editing?.accountNumber}
              className="admin-input"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">
              Account Title
            </label>
            <input name="accountTitle" defaultValue={editing?.accountTitle} className="admin-input" />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">
              Balance (Rs)
            </label>
            <input
              type="number"
              step="0.01"
              name="balance"
              defaultValue={editing?.balance ?? 0}
              className="admin-input"
            />
          </div>

          {error && <p className="sm:col-span-2 text-sm text-red-400">{error}</p>}

          <div className="sm:col-span-2 flex gap-3">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[var(--gold-light)] text-[var(--navy)] text-sm font-semibold uppercase tracking-wider"
            >
              {editing ? 'Save Changes' : 'Add Account'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false)
                setEditing(null)
              }}
              className="px-6 py-2.5 rounded-full border border-white/20 text-sm uppercase tracking-wider text-white/70"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {accounts.length === 0 && <p className="text-white/50 text-sm">No cash accounts added yet.</p>}
        {accounts.map((a) => (
          <div key={a.id} className="bg-white/5 border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white">{a.label}</span>
              <span className="text-[10px] uppercase tracking-widest text-[var(--gold-light)] px-2 py-0.5 rounded-full border border-[var(--gold-light)]/40">
                {a.provider}
              </span>
            </div>
            <div className="text-sm text-white/60">{a.accountTitle}</div>
            <div className="text-sm text-white/60 mb-3">{a.accountNumber}</div>
            <div className="text-xl mb-4">Rs {Number(a.balance).toLocaleString()}</div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setEditing(a)
                  setShowForm(true)
                }}
                className="px-4 py-2 rounded-full border border-white/20 text-xs uppercase tracking-wider text-white/70"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(a.id)}
                className="px-4 py-2 rounded-full border border-red-400/40 text-xs uppercase tracking-wider text-red-400"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}
