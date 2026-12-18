import { FooterSection } from '../components/sections/FooterSection'
import { SampleOrderEntryBookingForm } from '../components/forms/SampleOrderEntryBookingForm'
import { SiteShell } from '../components/layout/SiteShell'
import { OrderEntryWorkflow } from '../components/sampleOrderEntry/OrderEntryWorkflow'
import { JsonLd } from '../components/seo/JsonLd'
import { seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { webPageJsonLd } from '../lib/structuredData'

export function SampleOrderEntryPage() {
  usePageMeta(seo.sampleOrderEntry)

  return (
    <SiteShell showSideNav={false}>
      <JsonLd
        data={webPageJsonLd(
          seo.sampleOrderEntry.path,
          seo.sampleOrderEntry.title,
          seo.sampleOrderEntry.description,
        )}
      />
      <article className="mx-auto max-w-3xl py-8 md:py-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          Sample workflow. All companies, orders and numbers are mock data.
        </p>
        <h1 className="font-display mt-4 text-4xl text-balance md:text-5xl">
          See an order get checked, not retyped.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Watch how a customer purchase order is read, checked and approved in about 60 seconds. Then book a free chat
          about your own paperwork.
        </p>
        <a
          href="#book-chat"
          className="pixel-border mt-8 inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Book a free chat
        </a>

        <OrderEntryWorkflow />

        <WorkflowTagline />

        <section id="book-chat" className="mt-16 scroll-mt-24 border-t border-line pt-12 md:mt-20">
          <h2 className="font-display text-3xl text-balance">Book a free chat</h2>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">
            A short conversation about your business, your goals and where repeat admin is slowing your team down.
          </p>
          <SampleOrderEntryBookingForm />
        </section>
      </article>
      <FooterSection />
    </SiteShell>
  )
}

function WorkflowTagline() {
  return (
    <div className="mt-14 md:mt-16">
      <p className="font-display text-2xl text-balance md:text-3xl">AI reads. Code writes. Your team approves.</p>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">
        Your system stays. The retyping goes. BOTNIST builds around the systems you already run.
      </p>
    </div>
  )
}