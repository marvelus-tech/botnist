import { Link } from 'react-router-dom'
import { FooterSection } from '../components/sections/FooterSection'
import { SiteShell } from '../components/layout/SiteShell'
import { JsonLd } from '../components/seo/JsonLd'
import { seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { webPageJsonLd } from '../lib/structuredData'

export function PrivacyPage() {
  usePageMeta(seo.privacy)

  return (
    <SiteShell showSideNav={false}>
      <JsonLd data={webPageJsonLd(seo.privacy.path, seo.privacy.title, seo.privacy.description)} />
      <div className="flex flex-1 flex-col">
      <article className="max-w-2xl flex-1 py-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Legal</p>
        <h1 className="font-display mt-3 text-4xl">Privacy</h1>
        <p className="mt-6 leading-relaxed text-muted">
          This placeholder page keeps the site free of orphan links. Before launch, replace this
          copy with your analytics provider, contact form handling, and data retention notes.
        </p>
        <p className="mt-4 leading-relaxed text-muted">
          Until then, the site is a static Vite build with outbound links only. No accounts and no
          payment flows in v1.
        </p>
        <Link
          to="/"
          className="mt-10 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
        >
          Back to home
        </Link>
      </article>
      <FooterSection />
      </div>
    </SiteShell>
  )
}