import { createFileRoute, useRouter } from '@tanstack/react-router'
import { requireAdminPage } from '@/lib/admin-guard'
import { getOrders, updateOrderStatus } from '@/server/orders.functions'
import { AdminShell } from '@/components/admin/AdminShell'

export const Route = createFileRoute('/admin/orders')({
  component: AdminOrders,
  beforeLoad: () => requireAdminPage(),
  loader: () => getOrders(),
})

const STATUSES = ['pending', 'paid', 'delivered', 'cancelled']

const STATUS_COLORS: Record<string, string> = {
  pending: 'text-amber-400 border-amber-400/40',
  paid: 'text-sky-400 border-sky-400/40',
  delivered: 'text-emerald-400 border-emerald-400/40',
  cancelled: 'text-red-400 border-red-400/40',
}

function AdminOrders() {
  const orders = Route.useLoaderData()
  const router = useRouter()

  async function handleStatusChange(id: number, status: string) {
    await updateOrderStatus({ data: { id, status } })
    await router.invalidate()
  }

  return (
    <AdminShell>
      <h1 className="text-3xl mb-8" style={{ fontFamily: 'Fraunces, serif' }}>
        Order Matrix
      </h1>

      {orders.length === 0 ? (
        <p className="text-white/50 text-sm">No orders placed yet.</p>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => {
            const items = order.items as Array<{ name: string; price: number; quantity: number }>
            return (
              <div key={order.id} className="bg-white/5 border border-white/10 rounded-xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-white">
                      Order #{order.id} &middot; {order.customerName}
                    </div>
                    <div className="text-sm text-white/50">{order.customerPhone}</div>
                    <div className="text-sm text-white/50 mt-1 max-w-md">{order.shippingAddress}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg">Rs {Number(order.total).toLocaleString()}</div>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`mt-2 admin-input capitalize border ${STATUS_COLORS[order.status] ?? ''}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="text-black">
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-4 border-t border-white/10 pt-3 text-sm text-white/70 space-y-1">
                  {items.map((item, i) => (
                    <div key={i} className="flex justify-between">
                      <span>
                        {item.name} &times; {item.quantity}
                      </span>
                      <span>Rs {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </AdminShell>
  )
}
