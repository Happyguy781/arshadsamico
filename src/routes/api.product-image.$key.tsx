import { createFileRoute } from '@tanstack/react-router'
import { getProductImage } from '@/lib/blobs.server'

export const Route = createFileRoute('/api/product-image/$key')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const result = await getProductImage(decodeURIComponent(params.key))
        if (!result) {
          return new Response('Not found', { status: 404 })
        }
        const contentType =
          typeof result.metadata.contentType === 'string'
            ? result.metadata.contentType
            : 'application/octet-stream'
        return new Response(result.data as ArrayBuffer, {
          headers: {
            'Content-Type': contentType,
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        })
      },
    },
  },
})
