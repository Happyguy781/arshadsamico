import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { OrderModal } from './OrderModal'

export interface ProductCardData {
  id: number
  name: string
  description: string
  price: string
  salePrice: string | null
  onSale: boolean
  category: string
  imageKey: string | null
  stock: number
  featured: boolean
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const [ordering, setOrdering] = useState(false)
  const outOfStock = product.stock <= 0

  return (
    <div className="group flex flex-col">
      <Link
        to="/products/$productId"
        params={{ productId: String(product.id) }}
        className="block relative aspect-[4/5] rounded-2xl overflow-hidden border border-[var(--line)] bg-[var(--cream-dark)]"
      >
        {product.imageKey ? (
          <img
            src={`/api/product-image/${encodeURIComponent(product.imageKey)}`}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-body text-xs uppercase tracking-widest text-[var(--ink)]/30">
            No Image
          </div>
        )}
        {product.onSale && (
          <span className="absolute top-3 left-3 bg-[var(--gold)] text-[var(--cream)] text-[10px] font-body uppercase tracking-widest px-3 py-1 rounded-full">
            Sale
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-[var(--ink)]/50 text-[var(--cream)] font-body uppercase tracking-widest text-sm">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <Link to="/products/$productId" params={{ productId: String(product.id) }}>
            <h3 className="text-lg leading-tight hover:text-[var(--gold)] transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="font-body text-[11px] uppercase tracking-widest text-[var(--ink)]/50 mt-1">
            {product.category}
          </p>
        </div>
        <div className="text-right font-body shrink-0">
          {product.onSale && product.salePrice ? (
            <>
              <div className="text-sm line-through text-[var(--ink)]/40">
                Rs {Number(product.price).toLocaleString()}
              </div>
              <div className="text-base font-semibold text-[var(--gold)]">
                Rs {Number(product.salePrice).toLocaleString()}
              </div>
            </>
          ) : (
            <div className="text-base font-semibold">Rs {Number(product.price).toLocaleString()}</div>
          )}
        </div>
      </div>

      <button
        onClick={() => setOrdering(true)}
        disabled={outOfStock}
        className="mt-3 font-body text-xs uppercase tracking-widest px-4 py-2.5 rounded-full border border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--cream)] transition-colors disabled:opacity-30 disabled:pointer-events-none"
      >
        {outOfStock ? 'Unavailable' : 'Order Now'}
      </button>

      {ordering && <OrderModal product={product} onClose={() => setOrdering(false)} />}
    </div>
  )
}
