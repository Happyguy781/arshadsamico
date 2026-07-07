import { createFileRoute } from '@tanstack/react-router'
import { getSettings } from '@/server/settings.functions'

export const Route = createFileRoute('/contact')({
  component: Contact,
  loader: () => getSettings(),
})

function Contact() {
  const settings = Route.useLoaderData()

  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-20">
      <p className="font-body text-xs uppercase tracking-[0.4em] text-[var(--gold)] mb-4 text-center">
        Get In Touch
      </p>
      <h1 className="text-4xl md:text-5xl mb-10 text-center">Contact {settings.siteName}</h1>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--cream-dark)] p-10 font-body">
        <p className="leading-relaxed text-[var(--ink)]/80 whitespace-pre-line mb-8">
          {settings.contactInfo}
        </p>

        <div className="grid gap-6 sm:grid-cols-3 text-sm">
          {settings.contactPhone && (
            <div>
              <div className="text-[11px] uppercase tracking-widest text-[var(--gold)] mb-1">Phone</div>
              <div>{settings.contactPhone}</div>
            </div>
          )}
          {settings.contactEmail && (
            <div>
              <div className="text-[11px] uppercase tracking-widest text-[var(--gold)] mb-1">Email</div>
              <div>{settings.contactEmail}</div>
            </div>
          )}
          {settings.contactAddress && (
            <div>
              <div className="text-[11px] uppercase tracking-widest text-[var(--gold)] mb-1">Address</div>
              <div>{settings.contactAddress}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
