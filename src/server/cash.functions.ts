import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { cashAccounts } from '../../db/schema.js'
import { requireAdmin } from './auth.server.js'

export const getCashAccounts = createServerFn({ method: 'GET' }).handler(async () => {
  await requireAdmin()
  return db.select().from(cashAccounts).orderBy(cashAccounts.id)
})

const CashAccountInput = z.object({
  label: z.string().min(1),
  provider: z.string().default('JazzCash'),
  accountNumber: z.string().min(1),
  accountTitle: z.string().default(''),
  balance: z.number().default(0),
})

export const createCashAccount = createServerFn({ method: 'POST' })
  .inputValidator(CashAccountInput)
  .handler(async ({ data }) => {
    await requireAdmin()
    const [account] = await db
      .insert(cashAccounts)
      .values({ ...data, balance: data.balance.toFixed(2) })
      .returning()
    return account
  })

export const updateCashAccount = createServerFn({ method: 'POST' })
  .inputValidator(CashAccountInput.extend({ id: z.number() }))
  .handler(async ({ data }) => {
    await requireAdmin()
    const { id, ...values } = data
    const [account] = await db
      .update(cashAccounts)
      .set({ ...values, balance: values.balance.toFixed(2) })
      .where(eq(cashAccounts.id, id))
      .returning()
    return account
  })

export const deleteCashAccount = createServerFn({ method: 'POST' })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await requireAdmin()
    await db.delete(cashAccounts).where(eq(cashAccounts.id, data.id))
    return { success: true }
  })
