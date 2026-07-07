import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { requireAdminPage } from '@/lib/admin-guard'
import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
} from '@/server/products.functions'
import { AdminShell } from '@/components/admin/AdminShell'

export const Route = createFileRoute('/admin/products')({
  component: AdminProducts,
  beforeLoad: () => requireAdminPage(),
  loader: async () => {
    const [products, categories] = await Promise.all([getProducts(), getCategories()])
    return { products, categories }
  },
})

type Product = Awaited<ReturnType<typeof getProducts>>[number]

function AdminProducts() {
  const { products, categories } = Route.useLoaderData()
  const router = useRouter()
  const [editing, setEditing] = useState<Product | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const formData = new FormData(e.currentTarget)
    try {
      if (editing) {
        formData.set('id', String(editing.id))
        await updateProduct({ data: formData })
      } else {
        await createProduct({ data: formData })
      }
      setShowForm(false)
      setEditing(null)
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this product permanently?')) return
    await deleteProduct({ data: { id } })
    await router.invalidate()
  }

  function openEdit(product: Product) {
    setEditing(product)
    setShowForm(true)
  }

  function openCreate() {
    setEditing(null)
    setShowForm(true)
  }

  return (
    <AdminShell>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl" style={{ fontFamily: 'Fraunces, serif' }}>
          Products
        </h1>
        <button
          onClick={openCreate}
          className="px-5 py-2.5 rounded-full bg-[var(--gold-light)] text-[var(--navy)] text-sm font-semibold uppercase tracking-wider"
        >
          Add Product
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-10 grid gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2 text-lg mb-1">
            {editing ? `Edit ${editing.name}` : 'New Product'}
          </div>

          <Field label="Name">
            <input
              name="name"
              required
              defaultValue={editing?.name}
              className="admin-input"
            />
          </Field>

          <Field label="Category (set your own)">
            <input
              name="category"
              required
              list="categories"
              defaultValue={editing?.category}
              className="admin-input"
            />
            <datalist id="categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>

          <Field label="Price (Rs)">
            <input
              type="number"
              step="0.01"
              min="0"
              name="price"
              required
              defaultValue={editing?.price}
              className="admin-input"
            />
          </Field>

          <Field label="Stock">
            <input
              type="number"
              min="0"
              name="stock"
              required
              defaultValue={editing?.stock}
              className="admin-input"
            />
          </Field>

          {editing && (
            <>
              <Field label="On Sale">
                <select
                  name="onSale"
                  defaultValue={editing.onSale ? 'true' : 'false'}
                  className="admin-input"
                >
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </Field>
              <Field label="Sale Price (Rs)">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  name="salePrice"
                  defaultValue={editing.salePrice ?? ''}
                  className="admin-input"
                />
              </Field>
            </>
          )}

          <Field label="Featured on Homepage">
            <select
              name="featured"
              defaultValue={editing?.featured ? 'true' : 'false'}
              className="admin-input"
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </Field>

          <Field label="Product Photo">
            <input type="file" name="image" accept="image/*" className="admin-input" />
          </Field>

          <div className="sm:col-span-2">
            <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">
              Description
            </label>
            <textarea
              name="description"
              rows={4}
              defaultValue={editing?.description}
              className="admin-input w-full"
            />
          </div>

          {error && <p className="sm:col-span-2 text-sm text-red-400">{error}</p>}

          <div className="sm:col-span-2 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-[var(--gold-light)] text-[var(--navy)] text-sm font-semibold uppercase tracking-wider disabled:opacity-60"
            >
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Product'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false)
                setEditing(null)
              }}
              className="px-6 py-2.5 rounded-full border border-white/20 text-sm uppercase tracking-wider text-white/70"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4">
        {products.length === 0 && <p className="text-white/50 text-sm">No products yet.</p>}
        {products.map((p) => (
          <div
            key={p.id}
            className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4"
          >
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-white/10 shrink-0">
              {p.imageKey && (
                <img
                  src={`/api/product-image/${encodeURIComponent(p.imageKey)}`}
                  alt={p.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-white">{p.name}</span>
                <span className="text-[10px] uppercase tracking-widest text-[var(--gold-light)] px-2 py-0.5 rounded-full border border-[var(--gold-light)]/40">
                  {p.category}
                </span>
                {p.featured && (
                  <span className="text-[10px] uppercase tracking-widest text-white/60">Featured</span>
                )}
                {p.onSale && (
                  <span className="text-[10px] uppercase tracking-widest text-emerald-400">On Sale</span>
                )}
              </div>
              <div className="text-sm text-white/50 mt-1">
                Rs {Number(p.price).toLocaleString()} &middot; {p.stock} in stock
              </div>
            </div>
            <button
              onClick={() => openEdit(p)}
              className="px-4 py-2 rounded-full border border-white/20 text-xs uppercase tracking-wider text-white/70"
            >
              Edit
            </button>
            <button
              onClick={() => handleDelete(p.id)}
              className="px-4 py-2 rounded-full border border-red-400/40 text-xs uppercase tracking-wider text-red-400"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-wider text-white/50 mb-1">{label}</label>
      {children}
    </div>
  )
}
