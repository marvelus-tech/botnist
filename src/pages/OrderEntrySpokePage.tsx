import { Link, useParams } from 'react-router-dom'
import { NotFoundPage } from './NotFoundPage'
import { OrderEntrySpokeCard } from '../components/orderEntry/OrderEntrySpokeCard'
import { ShortAnswerCallout } from '../components/orderEntry/ShortAnswerCallout'
import { SpokeArticleBody } from '../components/orderEntry/SpokeArticleBody'
import { ContentPageLayout } from '../components/layout/ContentPageLayout'
import { JsonLd } from '../components/seo/JsonLd'
import {
  getOrderEntrySpoke,
  orderEntrySpokes,
} from '../content/orderEntrySpokes'
import { primaryCta, seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { orderEntrySpokeFaqJsonLd, orderEntrySpokeArticleJsonLd } from '../lib/structuredData'
import { GuidePhoto } from '../components/guides/GuidePhoto'
import { getGuideImagery } from '../content/guideImagery'
import { parseSpokeMarkdown } from '../lib/parseSpokeMarkdown'

export function OrderEntrySpokePage() {
  const { erpSlug } = useParams<{ erpSlug: string }>()
  const spoke = erpSlug ? getOrderEntrySpoke(erpSlug) : undefined
  usePageMeta(spoke?.seo ?? seo.orderEntry)

  if (!spoke) {
    return <NotFoundPage />
  }

  const blocks = parseSpokeMarkdown(spoke.bodyMarkdown)
  const others = orderEntrySpokes.filter((item) => item.slug !== spoke.slug)
  const imagery = getGuideImagery(spoke.path)

  return (
    <ContentPageLayout
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Order entry', href: '/order-entry' },
        { label: spoke.erp },
      ]}
      eyebrow={`${spoke.erp} order entry`}
      title={spoke.title}
      intro={spoke.dek}
      articleDates={{ published: spoke.publishedAt, modified: spoke.dateModified }}
      heroImage={imagery?.hero}
    >
      <JsonLd data={orderEntrySpokeArticleJsonLd(spoke)} />
      {spoke.faqForSchema.length > 0 ? <JsonLd data={orderEntrySpokeFaqJsonLd(spoke)} /> : null}

      {spoke.shortAnswer ? <ShortAnswerCallout>{spoke.shortAnswer}</ShortAnswerCallout> : null}

      {spoke.operatorsAsk ? (
        <aside className="mt-8 max-w-3xl border border-line bg-paper px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">What operators ask</p>
          <p className="mt-2 text-base leading-relaxed text-muted">{spoke.operatorsAsk}</p>
        </aside>
      ) : null}

      {imagery?.inline ? (
        <div className="mt-10 w-full">
          <GuidePhoto {...imagery.inline} />
        </div>
      ) : null}

      <div className="mt-10 max-w-3xl">
        <SpokeArticleBody blocks={blocks} />
      </div>

      {spoke.sources.length > 0 ? (
        <section className="mt-12 max-w-3xl border-t border-line pt-8" aria-labelledby="spoke-sources-heading">
          <h2 id="spoke-sources-heading" className="font-display text-2xl text-ink">
            Sources
          </h2>
          <p className="mt-2 text-sm text-muted">
            Forum and community threads cited in research for this guide (external links).
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted">
            {spoke.sources.map((href) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer" className="break-all underline underline-offset-2">
                  {href.replace(/^https:\/\//, '')}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-12 max-w-3xl border-t border-line pt-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Next steps</p>
        <div className="mt-4 flex flex-wrap gap-4">
          <Link
            to="/sample-order-entry"
            className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
          >
            Try sample workflow
          </Link>
          <Link to={primaryCta.href} className="pixel-border btn-secondary">
            {primaryCta.label}
          </Link>
          <Link
            to="/assessment"
            className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
          >
            Business Assessment
          </Link>
          <Link
            to="/order-entry"
            className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
          >
            Order entry hub
          </Link>
        </div>
      </section>

      <section className="mt-16 border-t border-line pt-12" aria-labelledby="related-spokes-heading">
        <h2 id="related-spokes-heading" className="font-display text-2xl md:text-3xl">
          More ERP guides
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {others.slice(0, 4).map((related) => (
            <OrderEntrySpokeCard key={related.slug} spoke={related} />
          ))}
        </div>
      </section>
    </ContentPageLayout>
  )
}