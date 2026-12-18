import { Link } from 'react-router-dom'
import { OrderEntryHoursCalculator } from '../components/orderEntry/OrderEntryHoursCalculator'
import { ContentPageLayout } from '../components/layout/ContentPageLayout'
import { JsonLd } from '../components/seo/JsonLd'
import { orderEntryHoursCalculatorPage, seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { faqPageJsonLd, webPageJsonLd } from '../lib/structuredData'

export function OrderEntryHoursCalculatorPage() {
  usePageMeta(seo.orderEntryHoursCalculator)

  const faqSchema = orderEntryHoursCalculatorPage.faqs.items.map((item) => ({
    question: item.question,
    answer: item.answer,
  }))

  return (
    <ContentPageLayout
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Order entry', href: '/order-entry' },
        { label: 'Hours calculator' },
      ]}
      eyebrow={orderEntryHoursCalculatorPage.eyebrow}
      title={orderEntryHoursCalculatorPage.title}
      intro={orderEntryHoursCalculatorPage.intro}
    >
      <JsonLd
        data={webPageJsonLd(
          seo.orderEntryHoursCalculator.path,
          seo.orderEntryHoursCalculator.title,
          seo.orderEntryHoursCalculator.description,
        )}
      />
      <JsonLd data={faqPageJsonLd(faqSchema)} />

      <OrderEntryHoursCalculator />

      <section className="mt-16 max-w-3xl border-t border-line pt-12 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-2xl text-ink">Disclaimer</h2>
        <p className="mt-4">{orderEntryHoursCalculatorPage.disclaimer}</p>
        <p className="mt-4">
          Compare industry context on the{' '}
          <Link to="/manufacturing" className="underline underline-offset-2">
            manufacturing
          </Link>{' '}
          and{' '}
          <Link to="/distribution" className="underline underline-offset-2">
            distribution
          </Link>{' '}
          guides, or return to the{' '}
          <Link to="/order-entry" className="underline underline-offset-2">
            order entry hub
          </Link>
          .
        </p>
      </section>
    </ContentPageLayout>
  )
}