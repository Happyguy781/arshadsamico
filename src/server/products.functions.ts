import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { products } from '../../db/schema.js'
import { requireAdmin } from './auth.server.js'
import { saveProductImage, deleteProductImage } from '../lib/blobs.server.js'

export const getProducts = createServerFn({ method: 'GET' }).handler(async () => {
  return db.select().from(products).orderBy(products.id)
})

export const getProduct = createServerFn({ method: 'GET' })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    const result = await db.select().from(products).where(eq(products.id, data.id))
    return result[0] ?? null
  })

export const getCategories = createServerFn({ method: 'GET' }).handler(async () => {
  const rows = await db.select({ category: products.category }).from(products)
  const set = new Set(rows.map((r) => r.category).filter(Boolean))
  return Array.from(set).sort()
})

const ProductInput = z.object({
  name: z.string().min(1),
  description: z.string().default(''),
  price: z.number().positive(),
  category: z.string().min(1),
  stock: z.number().int().min(0),
  featured: z.boolean().default(false),
})

export const createProduct = createServerFn({ method: 'POST' })
  .inputValidator((formData: FormData) => formData)
  .handler(async ({ data: formData }) => {
    await requireAdmin()

    const parsed = ProductInput.parse({
      name: String(formData.get('name') ?? ''),
      description: String(formData.get('description') ?? ''),
      price: Number(formData.get('price')),
      category: String(formData.get('category') ?? ''),
      stock: Number(formData.get('stock')),
      featured: formData.get('featured') === 'true',
    })

    let imageKey: string | undefined
    const file = formData.get('image') as File | null
    if (file && file.size > 0) {
      imageKey = await saveProductImage(file)
    }

    const [product] = await db
      .insert(products)
      .values({ ...parsed, price: parsed.price.toFixed(2), imageKey })
      .returning()
    return product
  })

export const updateProduct = createServerFn({ method: 'POST' })
  .inputValidator((formData: FormData) => formData)
  .handler(async ({ data: formData }) => {
    await requireAdmin()

    const id = Number(formData.get('id'))
    const parsed = ProductInput.parse({
      name: String(formData.get('name') ?? ''),
      description: String(formData.get('description') ?? ''),
      price: Number(formData.get('price')),
      category: String(formData.get('category') ?? ''),
      stock: Number(formData.get('stock')),
      featured: formData.get('featured') === 'true',
    })
    const onSale = formData.get('onSale') === 'true'
    const salePriceRaw = formData.get('salePrice')
    const salePrice = salePriceRaw ? Number(salePriceRaw).toFixed(2) : null

    const existing = (await db.select().from(products).where(eq(products.id, id)))[0]
    if (!existing) throw new Error('Product not found')

    let imageKey = existing.imageKey
    const file = formData.get('image') as File | null
    if (file && file.size > 0) {
      if (imageKey) await deleteProductImage(imageKey)
      imageKey = await saveProductImage(file)
    }

    const [product] = await db
      .update(products)
      .set({ ...parsed, price: parsed.price.toFixed(2), onSale, salePrice, imageKey })
      .where(eq(products.id, id))
      .returning()
    return product
  })

export const deleteProduct = createServerFn({ method: 'POST' })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await requireAdmin()
    const existing = (await db.select().from(products).where(eq(products.id, data.id)))[0]
    if (existing?.imageKey) await deleteProductImage(existing.imageKey)
    await db.delete(products).where(eq(products.id, data.id))
    return { success: true }
  })
