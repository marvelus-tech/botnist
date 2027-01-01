import { Link } from 'react-router-dom'
import { FaqAccordion } from '../components/faq/FaqAccordion'
import { OrderEntrySpokeCard } from '../components/orderEntry/OrderEntrySpokeCard'
import { ContentPageLayout } from '../components/layout/ContentPageLayout'
import { JsonLd } from '../components/seo/JsonLd'
import { orderEntryFaqs, orderEntryPage, seo } from '../config/site'
import { GuidePhoto } from '../components/guides/GuidePhoto'
import { getGuideImagery } from '../content/guideImagery'
import { orderEntrySpokes } from '../content/orderEntrySpokes'
import { usePageMeta } from '../hooks/usePageMeta'
import { orderEntryFaqJsonLd, orderEntryHubCollectionJsonLd, webPageJsonLd } from '../lib/structuredData'

export function OrderEntryPage() {
  usePageMeta(seo.orderEntry)
  const imagery = getGuideImagery(seo.orderEntry.path)

  return (
    <ContentPageLayout
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Order entry' }]}
      eyebrow={orderEntryPage.eyebrow}
      title={orderEntryPage.title}
      intro={orderEntryPage.intro}
      heroImage={imagery?.hero}
    >
      <JsonLd
        data={webPageJsonLd(seo.orderEntry.path, seo.orderEntry.title, seo.orderEntry.description)}
      />
      <JsonLd data={orderEntryFaqJsonLd()} />
      <JsonLd data={orderEntryHubCollectionJsonLd()} />

      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          to={orderEntryPage.ctas.primary.href}
          className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
        >
          {orderEntryPage.ctas.primary.label}
        </Link>
        <Link
          to={orderEntryPage.ctas.secondary.href}
          className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
        >
          {orderEntryPage.ctas.secondary.label}
        </Link>
        <Link
          to="/order-entry/hours-calculator"
          className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
        >
          Hours calculator
        </Link>
      </div>

      {imagery?.inline ? (
        <div className="mt-10 w-full">
          <GuidePhoto {...imagery.inline} />
        </div>
      ) : null}

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="order-entry-industry-heading">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Industries</p>
        <h2 id="order-entry-industry-heading" className="font-display mt-2 text-3xl md:text-4xl">
          Manufacturing and distribution
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          Long-form guides for plant CS teams and wholesale order desks, plus vertical notes for food and parts
          distributors.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/manufacturing', label: 'Manufacturing', dek: 'Make-to-stock and make-to-order PO intake.' },
            { href: '/distribution', label: 'Distribution', dek: 'EDI ends; PDFs keep coming from the long tail.' },
            { href: '/distribution/food', label: 'Food', dek: 'Catch weight, lots, and cut-off windows.' },
            { href: '/distribution/parts', label: 'Parts', dek: 'Supersessions, cores, and branch stock.' },
          ].map((item) => (
            <li key={item.href}>
              <Link to={item.href} className="block h-full border border-line p-4 hover:border-ink">
                <span className="font-body font-semibold text-ink">{item.label}</span>
                <p className="mt-2 text-sm text-muted">{item.dek}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="order-entry-spokes-heading">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">ERP guides</p>
        <h2 id="order-entry-spokes-heading" className="font-display mt-2 text-3xl md:text-4xl">
          Order entry by ERP
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          Deep dives on PDF and email intake for the systems mid-market teams already run. Same BOTNIST pattern
          everywhere: read, review, then post.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {orderEntryPage.spokes.map((hubSpoke) => {
            const spoke = orderEntrySpokes.find((item) => item.slug === hubSpoke.slug)
            if (!spoke) return null
            return (
              <OrderEntrySpokeCard
                key={hubSpoke.slug}
                spoke={{ ...spoke, title: hubSpoke.title, dek: hubSpoke.dek }}
              />
            )
          })}
        </div>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="order-entry-comparisons-heading">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Comparisons</p>
        <h2 id="order-entry-comparisons-heading" className="font-display mt-2 text-3xl md:text-4xl">
          EDI, OCR, and human review
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          Deep dives on channel strategy for mid-market order intake. Same BOTNIST rule everywhere: nothing posts to
          your ERP without an approver.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {orderEntryPage.comparisons.map((hubSpoke) => {
            const spoke = orderEntrySpokes.find((item) => item.slug === hubSpoke.slug)
            if (!spoke) return null
            return (
              <OrderEntrySpokeCard
                key={hubSpoke.slug}
                spoke={{ ...spoke, title: hubSpoke.title, dek: hubSpoke.dek }}
              />
            )
          })}
        </div>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="order-entry-problem-heading">
        <h2 id="order-entry-problem-heading" className="font-display text-3xl md:text-4xl">
          {orderEntryPage.problem.headline}
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">{orderEntryPage.problem.body}</p>
        <ul className="mt-6 max-w-2xl list-disc space-y-2 pl-5 text-muted">
          {orderEntryPage.problem.bullets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="order-entry-edi-heading">
        <h2 id="order-entry-edi-heading" className="font-display text-3xl md:text-4xl">
          {orderEntryPage.ediOcr.headline}
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">{orderEntryPage.ediOcr.body}</p>
        <ul className="mt-6 max-w-2xl list-disc space-y-2 pl-5 text-muted">
          {orderEntryPage.ediOcr.bullets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="order-entry-approach-heading">
        <h2 id="order-entry-approach-heading" className="font-display text-3xl md:text-4xl">
          {orderEntryPage.approach.headline}
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">{orderEntryPage.approach.body}</p>
        <ol className="mt-8 max-w-2xl space-y-4">
          {orderEntryPage.approach.steps.map((step, index) => (
            <li key={step} className="flex gap-4 leading-relaxed text-muted">
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink/70">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="order-entry-compare-heading">
        <h2 id="order-entry-compare-heading" className="font-display text-3xl md:text-4xl">
          {orderEntryPage.comparison.headline}
        </h2>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-3 pr-4 font-mono text-[10px] uppercase tracking-widest text-muted">
                  Topic
                </th>
                {orderEntryPage.comparison.columns.map((col) => (
                  <th
                    key={col}
                    scope="col"
                    className="py-3 pr-4 font-body text-sm font-semibold text-ink last:pr-0"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orderEntryPage.comparison.rows.map((row) => (
                <tr key={row.label} className="border-b border-line align-top">
                  <th scope="row" className="py-4 pr-4 font-medium text-ink">
                    {row.label}
                  </th>
                  {row.values.map((cell, cellIndex) => (
                    <td key={`${row.label}-${cellIndex}`} className="py-4 pr-4 text-muted last:pr-0">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="order-entry-faq-heading">
        <FaqAccordion block={orderEntryFaqs} idPrefix="order-entry-faq" defaultOpenIndex={0} />
      </section>

      <section className="border-t border-line py-12 md:py-20">
        <div className="flex flex-wrap gap-4">
          <Link
            to={orderEntryPage.ctas.primary.href}
            className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
          >
            {orderEntryPage.ctas.primary.label}
          </Link>
          <Link
            to={orderEntryPage.ctas.secondary.href}
            className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
          >
            {orderEntryPage.ctas.secondary.label}
          </Link>
          <Link
            to={orderEntryPage.ctas.tertiary.href}
            className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
          >
            {orderEntryPage.ctas.tertiary.label}
          </Link>
        </div>
      </section>
    </ContentPageLayout>
  )
}