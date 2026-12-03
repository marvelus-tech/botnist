export type FunnelPath = {
  id: 'projects' | 'products' | 'hire' | 'community'
  title: string
  plainEnglish: string
  href: string
  ctaLabel: string
}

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
  tagline: 'Gentech made legible.',
  description:
    'Plain-language guides to AI automation, open projects, and a clear path to hire O for product work.',
  // TODO: set before launch
  canonicalUrl: 'https://botnist.com',
  ogImage: '/og-card.svg',
  metaWhat: 'AI automation explained in human terms',
  metaWho: 'Builders, founders, curious normies',
  metaDate: 'Updated Dec 2026',
} as const

export const social = {
  // TODO: set before launch
  instagramUrl: 'https://instagram.com/yourbotanisthandle',
  instagramHandle: '@yourbotanisthandle',
  email: 'hello@botnist.com',
} as const

export const funnel: { paths: FunnelPath[] } = {
  paths: [
    {
      id: 'projects',
      title: 'Projects',
      plainEnglish: 'Things I ship in public: demos, experiments, and client builds.',
      href: '#projects',
      ctaLabel: 'See builds',
    },
    {
      id: 'products',
      title: 'Products',
      plainEnglish: 'Templates, kits, and small tools you can grab or trial.',
      href: '#products',
      ctaLabel: 'Browse tools',
    },
    {
      id: 'hire',
      title: 'Hire',
      plainEnglish: 'Need an agent-native product or automation? Book a straight talk.',
      href: '#hire',
      ctaLabel: 'Work with me',
    },
    {
      id: 'community',
      title: 'Community',
      plainEnglish: 'A low-noise room for gentech notes, drops, and office hours.',
      href: '#community',
      ctaLabel: 'Join the room',
    },
  ],
}

export const projects: ProjectCard[] = [
  {
    id: 'enpassant',
    title: 'En Passant',
    plainEnglish:
      'Chess on camera: tricky moves like en passant become obvious on screen without learning notation.',
    tags: ['chess', 'video', 'gentech'],
    href: 'https://enpassant.cam',
    featured: true,
  },
  {
    id: 'theagenc',
    title: 'The Agenc',
    plainEnglish:
      'Agency site and brand system for a Slovenian creative studio, shipped as a fast, editorial marketing front door.',
    tags: ['agency', 'web', 'branding'],
    href: 'https://theagenc.si/',
    featured: true,
  },
]

// TODO: set before launch
export const products: ProductRow[] = [
  {
    id: 'starter-kit',
    name: 'Agent landing kit',
    summary: 'Vite + MCP-ready funnel you can fork in an afternoon.',
    priceLabel: 'Free tier',
    href: 'https://example.com/kit',
    ctaLabel: 'Get the kit',
  },
  {
    id: 'audit',
    name: 'Gentech readability audit',
    summary: 'I rewrite one hero and one CTA so your AI story lands for humans.',
    priceLabel: 'Fixed fee',
    href: 'https://example.com/audit',
    ctaLabel: 'Book audit',
  },
]

export const hire = {
  headline: 'Hire O for agent-native product work',
  subline:
    'Strategy, prototypes, and production frontends where AI is the feature, not the footnote.',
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

/** TODO: set before launch (Formspree, Basin, or static POST endpoint) */
export const hireForm = {
  actionUrl: '',
  method: 'POST' as const,
}

export const community = {
  headline: 'Stay in the loop without another noisy feed',
  body: 'Short gentech notes, project drops, and occasional live build sessions.',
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
    title: 'BOTNIST | Gentech made legible',
    description:
      'Botnist.com is the Instagram funnel for gentech: projects, products, hire, and community links in one scroll page with plain-language AI automation.',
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