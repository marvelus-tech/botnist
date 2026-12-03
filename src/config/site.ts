export type ProjectCard = {
  id: string
  title: string
  plainEnglish: string
  tags: string[]
  href: string
  featured?: boolean
}

export type ProductRow = {
  id: string
  name: string
  summary: string
  priceLabel?: string
  href: string
  ctaLabel: string
}

export type HireBullet = {
  lead: string
  rest: string
}

export type RouteSeo = {
  title: string
  description: string
  path: string
}

export const site = {
  name: 'BOTNIST',
  wordmark: 'BOTNIST',
  description:
    'Plain-language guides to AI automation, open projects, and a clear path to work with Botanist on agent-native product work.',
  // TODO: set before launch
  canonicalUrl: 'https://botnist.com',
  ogImage: '/og-card.svg',
  metaWhat: 'AI automation explained in human terms',
  metaWho: 'Builders, founders, curious normies',
} as const

export const social = {
  instagramUrl: 'https://www.instagram.com/thebotnist/',
  instagramHandle: '@thebotnist',
  email: 'hello@botnist.com',
} as const

export const projects: ProjectCard[] = [
  {
    id: 'enpassant',
    title: 'En Passant',
    plainEnglish:
      'Connect chess players for face-to-face games with cameras on, so people anywhere can share a real over-the-board match as if you were in the same room.',
    tags: ['chess', 'video', 'live'],
    href: 'https://enpassant.cam',
    featured: true,
  },
  {
    id: 'theagenc',
    title: 'The Agenc',
    plainEnglish:
      'A web directory that lists specialists in automation and agentic AI solutions, so you can find the right help without wading through noise.',
    tags: ['directory', 'automation', 'agents'],
    href: 'https://theagenc.si/',
    featured: true,
  },
]

// TODO: set before launch
export const products: ProductRow[] = [
  {
    id: 'staff-assessment',
    name: 'Staff AI & automation assessment',
    summary:
      'We ask the people doing the work, put a dollar figure on every repeat task, then deliver a ranked findings report and a working demo on your paperwork. Melbourne-based, for teams from 1 to 150 staff.',
    priceLabel: 'From A$1,500 by headcount (AUD ex GST)',
    href: 'https://marvelus-tech.github.io/staff-assessment-deck/',
    ctaLabel: 'View the deck',
  },
]

export const hire = {
  headline: 'Work with Botanist on agent-native product',
  subline:
    'Strategy, prototypes, and production frontends where AI is the feature, not the footnote. We build with your team, not around it.',
  bullets: [
    {
      lead: 'Clarity first',
      rest: 'translate model capability into screens people actually understand',
    },
    {
      lead: 'Shippable speed',
      rest: 'Vite stacks, MCP hooks, and motion that respects reduced motion',
    },
    {
      lead: 'No slop',
      rest: 'editorial layout, real typography, zero purple-gradient filler',
    },
  ] satisfies HireBullet[],
  primaryCta: {
    label: 'Start a project',
    href: '/hire',
  },
}

/** Formspree endpoint for hire + future on-site captures (same form, distinguish via `formType`). */
export const formspreeEndpoint = 'https://formspree.io/f/xkjbwwqq' as const

export const hireForm = {
  actionUrl: formspreeEndpoint,
  method: 'POST' as const,
}

export const community = {
  headline: 'Stay in the loop without another noisy feed',
  body: 'Short project notes, drops, and occasional live build sessions.',
  // TODO: set before launch
  joinCta: {
    label: 'Join community',
    href: 'https://example.com/community',
  },
  perks: [
    'Early looks at experiments',
    'Plain-English breakdowns of new model tooling',
    'Office hours when a build is stuck',
  ],
}

export const seo = {
  home: {
    title: 'BOTNIST | AI automation in plain language',
    description:
      'Botnist.com links to projects, products, hire, and community on one scroll page. AI automation and builds explained in plain language.',
    path: '/',
  },
  privacy: {
    title: 'Privacy | BOTNIST',
    description:
      'Privacy policy placeholder for Botnist.com. Describes analytics, email, and data handling once final tooling is selected before the public launch.',
    path: '/privacy',
  },
  hire: {
    title: 'Hire | BOTNIST',
    description:
      'Start a BOTNIST project with a plain-language hire form: your goals, stack notes, budget range, and timeline. For agent-native product work without Calendly.',
    path: '/hire',
  },
} satisfies Record<string, RouteSeo>