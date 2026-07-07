import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import { getProduct } from '@/server/products.functions'
import { OrderModal } from '@/components/OrderModal'

export const Route = createFileRoute('/products/$productId')({
  component: ProductDetail,
  loader: async ({ params }) => {
    const product = await getProduct({ data: { id: Number(params.productId) } })
    if (!product) throw notFound()
    return product
  },
})

function ProductDetail() {
  const product = Route.useLoaderData()
  const [ordering, setOrdering] = useState(false)
  const outOfStock = product.stock <= 0

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12">
      <Link to="/" className="font-body text-xs uppercase tracking-widest text-[var(--ink)]/60 hover:text-[var(--gold)]">
        &larr; Back to Collection
      </Link>

      <div className="mt-8 flex flex-col md:flex-row gap-12">
        <div className="w-full md:w-1/2">
          <div className="aspect-square rounded-2xl overflow-hidden border border-[var(--line)] bg-[var(--cream-dark)]">
            {product.imageKey ? (
              <img
                src={`/api/product-image/${encodeURIComponent(product.imageKey)}`}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-body text-xs uppercase tracking-widest text-[var(--ink)]/30">
                No Image
              </div>
            )}
          </div>
        </div>

        <div className="w-full md:w-1/2">
          <p className="font-body text-[11px] uppercase tracking-widest text-[var(--gold)] mb-2">
            {product.category}
          </p>
          <h1 className="text-4xl mb-4">{product.name}</h1>

          <div className="font-body mb-6">
            {product.onSale && product.salePrice ? (
              <div className="flex items-center gap-3">
                <span className="text-lg line-through text-[var(--ink)]/40">
                  Rs {Number(product.price).toLocaleString()}
                </span>
                <span className="text-2xl font-semibold text-[var(--gold)]">
                  Rs {Number(product.salePrice).toLocaleString()}
                </span>
              </div>
            ) : (
              <span className="text-2xl font-semibold">Rs {Number(product.price).toLocaleString()}</span>
            )}
          </div>

          <p className="font-body leading-relaxed text-[var(--ink)]/75 mb-8 whitespace-pre-line">
            {product.description || 'A finely made piece from the Arshad Sami Co collection.'}
          </p>

          <p className="font-body text-sm text-[var(--ink)]/60 mb-6">
            {outOfStock ? 'Currently out of stock.' : `${product.stock} in stock, ready to ship.`}
          </p>

          <button
            onClick={() => setOrdering(true)}
            disabled={outOfStock}
            className="font-body text-xs uppercase tracking-widest px-8 py-3 rounded-full bg-[var(--ink)] text-[var(--cream)] disabled:opacity-30 disabled:pointer-events-none"
          >
            {outOfStock ? 'Unavailable' : 'Order Now'}
          </button>
        </div>
      </div>

      {ordering && <OrderModal product={product} onClose={() => setOrdering(false)} />}
    </div>
  )
}
