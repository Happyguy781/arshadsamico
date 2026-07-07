import { createFileRoute } from '@tanstack/react-router'
import { getProducts } from '@/server/products.functions'
import { getSettings } from '@/server/settings.functions'
import { ProductCard } from '@/components/ProductCard'

export const Route = createFileRoute('/')({
  component: Home,
  loader: async () => {
    const [products, settings] = await Promise.all([getProducts(), getSettings()])
    return { products, settings }
  },
})

function Home() {
  const { products, settings } = Route.useLoaderData()

  const featured = products.filter((p) => p.featured)
  const onSale = products.filter((p) => p.onSale)
  const inStockCount = products.filter((p) => p.stock > 0).length

  return (
    <div>
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(135deg, var(--ink) 0, var(--ink) 1px, transparent 1px, transparent 28px)',
          }}
        />
        <div className="relative max-w-6xl mx-auto px-6 md:px-10 py-24 md:py-32 text-center">
          <p className="font-body text-xs uppercase tracking-[0.4em] text-[var(--gold)] mb-6">
            {settings.tagline}
          </p>
          <h1 className="text-5xl md:text-7xl mb-6" style={{ fontWeight: 500 }}>
            {settings.siteName}
          </h1>
          <p className="font-body max-w-xl mx-auto text-[var(--ink)]/70 leading-relaxed">
            A considered collection of stationery, chosen for people who notice the weight of
            paper and the pull of a good pen. {inStockCount} pieces currently in stock.
          </p>
        </div>
      </section>

      {onSale.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 md:px-10 py-16">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="text-3xl">On Sale</h2>
            <span className="font-body text-xs uppercase tracking-widest text-[var(--gold)]">
              Limited time
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {onSale.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 md:px-10 py-16">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="text-3xl">Featured</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="max-w-6xl mx-auto px-6 md:px-10 py-16">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="text-3xl">The Full Collection</h2>
        </div>
        {products.length === 0 ? (
          <p className="font-body text-[var(--ink)]/60">
            The collection is being prepared. Please check back shortly.
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
