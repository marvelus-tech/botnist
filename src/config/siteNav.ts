/** Site-wide primary navigation (all layouts). */
export const primarySiteNav = [
  { href: '/order-entry', label: 'Order entry' },
  { href: '/sample-order-entry', label: 'Sample workflow' },
  { href: '/#industries', label: 'Industries' },
  { href: '/assessment', label: 'Assessment' },
  { href: '/field-notes', label: 'Field Notes' },
] as const

export const primaryCta = {
  label: 'Book a chat',
  href: '/hire',
} as const

/** In-page section anchors for the marketing home. */
export const homeSectionNav = [
  { href: '#how-we-work', label: 'How we work' },
  { href: '#proof', label: 'Proof' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
] as const