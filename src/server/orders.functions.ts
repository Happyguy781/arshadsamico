import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { eq, sql } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { orders, products } from '../../db/schema.js'
import { requireAdmin } from './auth.server.js'

const OrderItemSchema = z.object({
  productId: z.number(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().int().positive(),
})

const CreateOrderInput = z.object({
  customerName: z.string().min(1),
  customerPhone: z.string().default(''),
  shippingAddress: z.string().min(1),
  items: z.array(OrderItemSchema).min(1),
})

export const createOrder = createServerFn({ method: 'POST' })
  .inputValidator(CreateOrderInput)
  .handler(async ({ data }) => {
    const total = data.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

    for (const item of data.items) {
      const [product] = await db.select().from(products).where(eq(products.id, item.productId))
      if (!product || product.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${item.name}`)
      }
    }

    const [order] = await db
      .insert(orders)
      .values({
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        shippingAddress: data.shippingAddress,
        items: data.items,
        total: total.toFixed(2),
        status: 'pending',
      })
      .returning()

    return order
  })

export const getOrders = createServerFn({ method: 'GET' }).handler(async () => {
  await requireAdmin()
  return db.select().from(orders).orderBy(sql`${orders.createdAt} DESC`)
})

function stockShouldBeDeducted(status: string) {
  return status === 'paid' || status === 'delivered'
}

export const updateOrderStatus = createServerFn({ method: 'POST' })
  .inputValidator((data: { id: number; status: string }) => data)
  .handler(async ({ data }) => {
    await requireAdmin()

    const [existing] = await db.select().from(orders).where(eq(orders.id, data.id))
    if (!existing) throw new Error('Order not found')

    const wasDeducted = existing.stockDeducted
    const shouldBeDeducted = stockShouldBeDeducted(data.status)

    if (shouldBeDeducted && !wasDeducted) {
      for (const item of existing.items) {
        const [product] = await db.select().from(products).where(eq(products.id, item.productId))
        if (!product || product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${item.name}`)
        }
      }
      for (const item of existing.items) {
        await db
          .update(products)
          .set({ stock: sql`${products.stock} - ${item.quantity}` })
          .where(eq(products.id, item.productId))
      }
    } else if (!shouldBeDeducted && wasDeducted) {
      for (const item of existing.items) {
        await db
          .update(products)
          .set({ stock: sql`${products.stock} + ${item.quantity}` })
          .where(eq(products.id, item.productId))
      }
    }

    const [order] = await db
      .update(orders)
      .set({ status: data.status, stockDeducted: shouldBeDeducted })
      .where(eq(orders.id, data.id))
      .returning()
    return order
  })
