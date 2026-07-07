import { createFileRoute } from '@tanstack/react-router'
import { requireAdminPage } from '@/lib/admin-guard'
import { getDashboardStats } from '@/server/dashboard.functions'
import { AdminShell } from '@/components/admin/AdminShell'

export const Route = createFileRoute('/admin/')({
  component: AdminDashboard,
  beforeLoad: () => requireAdminPage(),
  loader: () => getDashboardStats(),
})

function AdminDashboard() {
  const stats = Route.useLoaderData()

  const statusEntries = Object.entries(stats.ordersByStatus)

  return (
    <AdminShell>
      <h1 className="text-3xl mb-8" style={{ fontFamily: 'Fraunces, serif' }}>
        Dashboard
      </h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-10">
        <StatCard label="Total Stock" value={stats.totalStock.toLocaleString()} />
        <StatCard label="Total Products" value={stats.totalProducts.toLocaleString()} />
        <StatCard label="Units Sold" value={stats.totalSold.toLocaleString()} />
        <StatCard label="Total Orders" value={stats.totalOrders.toLocaleString()} />
        <StatCard
          label="Revenue (Paid + Delivered)"
          value={`Rs ${stats.totalRevenue.toLocaleString()}`}
        />
        <StatCard label="Cash Flow Balance" value={`Rs ${stats.totalCashBalance.toLocaleString()}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="text-lg mb-4 text-white/90">Orders by Status</h2>
          {statusEntries.length === 0 ? (
            <p className="text-sm text-white/50">No orders yet.</p>
          ) : (
            <ul className="space-y-2">
              {statusEntries.map(([status, count]) => (
                <li key={status} className="flex items-center justify-between text-sm">
                  <span className="capitalize text-white/70">{status}</span>
                  <span className="text-white">{count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="text-lg mb-4 text-white/90">Low Stock Alerts</h2>
          {stats.lowStock.length === 0 ? (
            <p className="text-sm text-white/50">All products are well stocked.</p>
          ) : (
            <ul className="space-y-2">
              {stats.lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between text-sm">
                  <span className="text-white/70">{p.name}</span>
                  <span className="text-[var(--gold-light)]">{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AdminShell>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
      <div className="text-2xl mb-1">{value}</div>
      <div className="text-[11px] uppercase tracking-widest text-white/50">{label}</div>
    </div>
  )
}
