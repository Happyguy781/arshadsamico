import { useState } from 'react'
import { createOrder } from '@/server/orders.functions'

export interface OrderProduct {
  id: number
  name: string
  price: string
  salePrice: string | null
  onSale: boolean
  stock: number
}

export function OrderModal({ product, onClose }: { product: OrderProduct; onClose: () => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')

  const unitPrice = Number(product.onSale && product.salePrice ? product.salePrice : product.price)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('submitting')
    setError('')
    try {
      await createOrder({
        data: {
          customerName: name,
          customerPhone: phone,
          shippingAddress: address,
          items: [{ productId: product.id, name: product.name, price: unitPrice, quantity }],
        },
      })
      setStatus('done')
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Something went wrong placing your order.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink)]/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[var(--cream)] rounded-2xl border border-[var(--line)] p-8 shadow-2xl font-body"
        onClick={(e) => e.stopPropagation()}
      >
        {status === 'done' ? (
          <div className="text-center py-6">
            <div
              className="text-2xl mb-3"
              style={{ fontFamily: 'Fraunces, serif' }}
            >
              Order Received
            </div>
            <p className="text-sm text-[var(--ink)]/70 mb-6">
              Thank you, {name.split(' ')[0]}. We have logged your order for {product.name} and will
              reach out to confirm delivery to your address.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-[var(--ink)] text-[var(--cream)] text-sm uppercase tracking-wider"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="text-2xl mb-1" style={{ fontFamily: 'Fraunces, serif' }}>
              Order {product.name}
            </div>
            <p className="text-xs uppercase tracking-widest text-[var(--gold)] mb-6">
              Rs {unitPrice.toLocaleString()} each &middot; {product.stock} in stock
            </p>

            <label className="block text-xs uppercase tracking-wider text-[var(--ink)]/60 mb-1">
              Full Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full mb-4 px-4 py-2.5 rounded-lg border border-[var(--line)] bg-white/60 focus:outline-none focus:border-[var(--gold)]"
            />

            <label className="block text-xs uppercase tracking-wider text-[var(--ink)]/60 mb-1">
              Phone Number
            </label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full mb-4 px-4 py-2.5 rounded-lg border border-[var(--line)] bg-white/60 focus:outline-none focus:border-[var(--gold)]"
            />

            <label className="block text-xs uppercase tracking-wider text-[var(--ink)]/60 mb-1">
              Shipping Address
            </label>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full mb-4 px-4 py-2.5 rounded-lg border border-[var(--line)] bg-white/60 focus:outline-none focus:border-[var(--gold)]"
            />

            <label className="block text-xs uppercase tracking-wider text-[var(--ink)]/60 mb-1">
              Quantity
            </label>
            <input
              type="number"
              min={1}
              max={product.stock}
              required
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full mb-6 px-4 py-2.5 rounded-lg border border-[var(--line)] bg-white/60 focus:outline-none focus:border-[var(--gold)]"
            />

            {error && <p className="text-sm text-red-700 mb-4">{error}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-2.5 rounded-full border border-[var(--line)] text-sm uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="flex-1 px-6 py-2.5 rounded-full bg-[var(--ink)] text-[var(--cream)] text-sm uppercase tracking-wider disabled:opacity-60"
              >
                {status === 'submitting' ? 'Placing...' : 'Place Order'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
