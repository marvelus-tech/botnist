import { Link } from 'react-router-dom'
import { SiteChromeWidth } from '../components/layout/SiteChromeWidth'
import { SiteFooter } from '../components/layout/SiteFooter'
import { SiteShell } from '../components/layout/SiteShell'
import { JsonLd } from '../components/seo/JsonLd'
import { seo, social } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { webPageJsonLd } from '../lib/structuredData'

export function PrivacyPage() {
  usePageMeta(seo.privacy)

  return (
    <SiteShell showSideNav={false}>
      <JsonLd data={webPageJsonLd(seo.privacy.path, seo.privacy.title, seo.privacy.description)} />
      <div className="flex flex-1 flex-col">
        <SiteChromeWidth className="flex-1">
          <article className="max-w-2xl py-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Legal</p>
          <h1 className="font-display mt-3 text-4xl">Privacy policy</h1>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted">Last updated: December 26, 2026</p>

          <div className="mt-8 space-y-6 text-base leading-relaxed text-muted">
            <p>
              BOTNIST operates botnist.com for mid-market operations teams exploring order entry automation and Business
              Assessments. This policy explains what we collect when you use our contact forms and how we handle it.
            </p>

            <section aria-labelledby="privacy-collect">
              <h2 id="privacy-collect" className="font-display text-2xl text-ink">
                What we collect
              </h2>
              <p className="mt-3">
                When you submit the contact form, sample workflow booking form, or other on-site inquiry forms, we
                receive the fields you enter (for example name, email, company, message, and optional qualifiers).
                Forms post through our secure form handler (Formspree) so we can reply by email.
              </p>
            </section>

            <section aria-labelledby="privacy-use">
              <h2 id="privacy-use" className="font-display text-2xl text-ink">
                How we use it
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>Respond to your request and schedule conversations.</li>
                <li>Prepare scoped follow-up on assessments or builds you ask about.</li>
                <li>Improve our site copy and workflows when patterns show confusion (aggregated, not sold).</li>
              </ul>
            </section>

            <section aria-labelledby="privacy-plugin">
              <h2 id="privacy-plugin" className="font-display text-2xl text-ink">
                Back-Office Audit plugin
              </h2>
              <p className="mt-3">
                The free BOTNIST Back-Office Audit ChatGPT plugin sends URLs you provide to our MCP server so we can
                fetch public pages, score paperwork signals, and return structured results. We do not require sign-in for
                the tool. We cache public page signals per domain for up to seven days to reduce repeat load. We do not
                store your ChatGPT account ID with those URLs. Aggregate counters (tool name, mode, latency bucket, day)
                help us keep the service reliable.
              </p>
            </section>

            <section aria-labelledby="privacy-analytics">
              <h2 id="privacy-analytics" className="font-display text-2xl text-ink">
                Analytics
              </h2>
              <p className="mt-3">
                We may use privacy-oriented analytics to understand page views and sample workflow usage (including
                campaign query parameters on the sample order entry page). Analytics do not receive payment card data.
                If tooling changes, we will update this section.
              </p>
            </section>

            <section aria-labelledby="privacy-assessment-data">
              <h2 id="privacy-assessment-data" className="font-display text-2xl text-ink">
                Assessment and automation data
              </h2>
              <p className="mt-3">
                For Business Assessments and design work, redacted sample documents are enough to map workflows. We use
                production data only in environments your IT team approves, with least-privilege credentials. Nothing writes
                to your ERP or goes outbound without a named person approving it in a review queue.
              </p>
              <p className="mt-3">
                We do not keep customer purchase orders or similar paperwork longer than needed for delivery and
                support. We do not use your business documents to train public models. We do not claim SOC 2, ISO, or
                other third-party certifications on this site; ask us what controls apply to your engagement.
              </p>
            </section>

            <section aria-labelledby="privacy-retention">
              <h2 id="privacy-retention" className="font-display text-2xl text-ink">
                Retention and sharing
              </h2>
              <p className="mt-3">
                We keep inquiry messages as long as needed to work with you and meet basic business record needs. We do
                not sell personal information. We share data only with processors that help us operate (for example email
                delivery and form handling) under their terms.
              </p>
            </section>

            <section aria-labelledby="privacy-rights">
              <h2 id="privacy-rights" className="font-display text-2xl text-ink">
                Your choices
              </h2>
              <p className="mt-3">
                You can ask us to correct or delete inquiry data by emailing{' '}
                <a href={`mailto:${social.email}`} className="text-ink underline underline-offset-2">
                  {social.email}
                </a>
                . California and other state privacy rights requests are welcome at the same address.
              </p>
            </section>
          </div>

          <Link
            to="/"
            className="mt-10 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
          >
            Back to home
          </Link>
          </article>
        </SiteChromeWidth>
        <SiteFooter />
      </div>
    </SiteShell>
  )
}