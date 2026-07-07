import { getStore } from '@netlify/blobs'

function getProductImageStore() {
  return getStore('product-images')
}

export async function saveProductImage(file: File): Promise<string> {
  const key = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`
  const store = getProductImageStore()
  await store.set(key, await file.arrayBuffer(), {
    metadata: { contentType: file.type },
  })
  return key
}

export async function getProductImage(key: string) {
  const store = getProductImageStore()
  return store.getWithMetadata(key, { type: 'arrayBuffer' })
}

export async function deleteProductImage(key: string) {
  const store = getProductImageStore()
  await store.delete(key)
}
