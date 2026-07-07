import { createServerFn } from '@tanstack/react-start'
import { db } from '../../db/index.js'
import { products, orders, cashAccounts } from '../../db/schema.js'
import { requireAdmin } from './auth.server.js'

export const getDashboardStats = createServerFn({ method: 'GET' }).handler(async () => {
  await requireAdmin()

  const allProducts = await db.select().from(products)
  const allOrders = await db.select().from(orders)
  const allCash = await db.select().from(cashAccounts)

  const totalStock = allProducts.reduce((sum, p) => sum + p.stock, 0)
  const totalProducts = allProducts.length
  const totalOrders = allOrders.length
  const totalRevenue = allOrders
    .filter((o) => o.status === 'paid' || o.status === 'delivered')
    .reduce((sum, o) => sum + Number(o.total), 0)

  let totalSold = 0
  for (const order of allOrders) {
    const items = order.items as Array<{ quantity: number }>
    totalSold += items.reduce((sum, i) => sum + i.quantity, 0)
  }

  const ordersByStatus: Record<string, number> = {}
  for (const order of allOrders) {
    ordersByStatus[order.status] = (ordersByStatus[order.status] ?? 0) + 1
  }

  const totalCashBalance = allCash.reduce((sum, a) => sum + Number(a.balance), 0)

  const lowStock = allProducts.filter((p) => p.stock <= 5).map((p) => ({ id: p.id, name: p.name, stock: p.stock }))

  return {
    totalStock,
    totalProducts,
    totalOrders,
    totalSold,
    totalRevenue,
    ordersByStatus,
    totalCashBalance,
    lowStock,
  }
})
