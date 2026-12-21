import { Link } from 'react-router-dom'
import { ContentPageLayout } from '../components/layout/ContentPageLayout'
import { usePageMeta } from '../hooks/usePageMeta'

const helpfulLinks = [
  { label: 'Home', href: '/' },
  { label: 'Order entry', href: '/order-entry' },
  { label: 'Sample workflow', href: '/sample-order-entry' },
  { label: 'Business Assessment', href: '/assessment' },
  { label: 'Book a chat', href: '/hire' },
] as const

export function NotFoundPage() {
  usePageMeta({
    title: 'Page not found | BOTNIST',
    description:
      'This page is not on botnist.com. Return to order entry guides, the sample workflow, or book a chat with BOTNIST.',
    path: '/404',
  })

  return (
    <ContentPageLayout
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Not found' }]}
      eyebrow="404"
      title="Page not found"
      intro=""
    >
      <p className="max-w-2xl text-lg leading-relaxed text-muted">
        The URL you opened is not on this site. Try one of the links below, or book a short chat if you were looking for
        help with order entry or a Business Assessment.
      </p>
      <ul className="mt-8 flex flex-wrap gap-3">
        {helpfulLinks.map((item) => (
          <li key={item.href}>
            <Link
              to={item.href}
              className="pixel-border btn-secondary px-5"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </ContentPageLayout>
  )
}