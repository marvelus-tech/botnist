import { Link } from 'react-router-dom'
import { ContentPageLayout } from '../components/layout/ContentPageLayout'
import { JsonLd } from '../components/seo/JsonLd'
import { backOfficeAuditPage, primaryCta, seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { backOfficeAuditSoftwareJsonLd, breadcrumbJsonLd, faqPageJsonLd, webPageJsonLd } from '../lib/structuredData'

export function BackOfficeAuditPage() {
  usePageMeta(seo.backOfficeAudit)

  const faqSchema = backOfficeAuditPage.faqs.items.map((item) => ({
    question: item.question,
    answer: item.answer,
  }))

  return (
    <ContentPageLayout
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Back-Office Audit' },
      ]}
      eyebrow={backOfficeAuditPage.eyebrow}
      title={backOfficeAuditPage.title}
      intro={backOfficeAuditPage.intro}
    >
      <JsonLd
        data={webPageJsonLd(
          seo.backOfficeAudit.path,
          seo.backOfficeAudit.title,
          seo.backOfficeAudit.description,
        )}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Back-Office Audit', path: seo.backOfficeAudit.path },
        ])}
      />
      <JsonLd data={faqPageJsonLd(faqSchema)} />
      <JsonLd data={backOfficeAuditSoftwareJsonLd()} />

      <section className="mt-12 max-w-3xl border border-line bg-paper p-6 md:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Example output</p>
        <h2 className="font-display mt-2 text-2xl text-ink">Sample score card (illustrative)</h2>
        <p className="mt-3 text-sm text-muted">
          Fictional distributor. Real audits use evidence from your URL.
        </p>
        <div className="mt-6 border border-line p-5">
          <p className="font-mono text-xs text-muted">example-midwest-supply.com · Confidence: Medium</p>
          <p className="mt-4 font-display text-3xl text-ink">
            68 <span className="text-lg text-muted">/ 100</span>
          </p>
          <p className="mt-1 text-xs text-muted">Back-Office Paperwork Score</p>
          <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm">
            <li>Customer PO entry · evidence: &quot;Email your PO to orders@…&quot;</li>
            <li>Vendor invoice intake · evidence: 3 vendor PDF forms</li>
            <li>Quote / RFQ intake · evidence: Request a quote form</li>
          </ol>
        </div>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="font-display text-2xl text-ink">{backOfficeAuditPage.signals.title}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
          {backOfficeAuditPage.signals.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-2xl text-ink">{backOfficeAuditPage.scoring.title}</h2>
        <p className="mt-4 text-sm leading-relaxed text-muted">{backOfficeAuditPage.scoring.body}</p>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-2xl text-ink">{backOfficeAuditPage.workflows.title}</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted">
          {backOfficeAuditPage.workflows.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>

      <section className="mt-16 max-w-3xl border-t border-line pt-12">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{backOfficeAuditPage.faqs.eyebrow}</p>
        <h2 className="font-display mt-2 text-2xl text-ink">{backOfficeAuditPage.faqs.title}</h2>
        <p className="mt-2 text-sm text-muted">{backOfficeAuditPage.faqs.intro}</p>
        <dl className="mt-8 space-y-8">
          {backOfficeAuditPage.faqs.items.map((faq) => (
            <div key={faq.question}>
              <dt className="font-display text-lg text-ink">{faq.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted">
                {faq.answer}{' '}
                {'cta' in faq && faq.cta ? (
                  <Link to={faq.cta.href} className="text-ink underline underline-offset-2">
                    {faq.cta.label}
                  </Link>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16 max-w-3xl border border-line bg-ink p-6 text-paper md:p-8">
        <h2 className="font-display text-2xl">Want staff interviews and a ranked report?</h2>
        <p className="mt-3 text-sm leading-relaxed text-paper/80">
          The free audit reads public pages. The Business Assessment maps how work actually runs through your team.
        </p>
        <Link
          to="/assessment"
          className="mt-6 inline-flex min-h-11 items-center border border-gold bg-gold px-5 font-mono text-xs uppercase tracking-widest text-ink"
        >
          {primaryCta.label}
        </Link>
      </section>
    </ContentPageLayout>
  )
}