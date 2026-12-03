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
  external?: boolean
}

export type ServiceOfferingCta = {
  label: string
  href: string
  external?: boolean
}

export type ServiceOffering = {
  id: string
  title: string
  summary: string
  cta?: ServiceOfferingCta
}

export type ServiceCta = {
  label: string
  href: string
  external?: boolean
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
  metaWhat: 'Everyday AI that works',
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
      'We ask the people doing the work, put a dollar figure on every repeat task, then deliver a ranked findings report and a working demo on your paperwork. Melbourne-based, for teams from 1 to many staff.',
    priceLabel: 'From A$1,500 by headcount',
    href: '/hire?interest=staff-assessment',
    ctaLabel: 'Book assessment',
  },
]

export const services = {
  headline: 'Assessment, build, and delivery for teams that run on paperwork',
  subline:
    'Melbourne-based work for founders and teams from 1 to many staff: find repeat work in dollars, ship agent-native product, or turn the report into live tools.',
  offerings: [
    {
      id: 'staff-assessment',
      title: 'Staff AI & automation assessment',
      summary:
        'We talk to the people doing the work, put a dollar figure on every repeat task, then deliver a ranked findings report and a working demo on your real paperwork.',
      cta: {
        label: 'Book assessment',
        href: '/hire?interest=staff-assessment',
      },
    },
    {
      id: 'agent-native-product',
      title: 'Agent-native product development',
      summary:
        'Strategy, prototypes, and production UI where AI is the feature. We design and build with your team so the product ships, not just the demo.',
      cta: {
        label: 'Get in touch',
        href: '/hire?interest=agent-native-product',
      },
    },
    {
      id: 'implementation',
      title: 'From report to shipped',
      summary:
        'Take the top priorities from your assessment into working automations, integrations, or internal tools. For teams that need the deck to become delivery, not another slide.',
      cta: {
        label: 'Get in touch',
        href: '/hire?interest=implementation',
      },
    },
  ] satisfies ServiceOffering[],
  primaryCta: {
    label: 'Start a project',
    href: '/hire',
  },
  secondaryCta: {
    label: 'Book assessment',
    href: '/hire?interest=staff-assessment',
  },
} satisfies {
  headline: string
  subline: string
  offerings: ServiceOffering[]
  primaryCta: ServiceCta
  secondaryCta?: ServiceCta
}

/** Short copy for the /hire inquiry form only (homepage services live in `services`). */
export const hire = {
  headline: 'Tell us what you need',
  subline:
    'Assessment, a new agent-native product, or implementation after a report. A few fields below and we reply with sensible next steps.',
}

/** Formspree endpoint for hire + future on-site captures (same form, distinguish via `formType`). */
export const formspreeEndpoint = 'https://formspree.io/f/xkjbwwqq' as const

/** Service options for the hire form; values match `services.offerings` ids where applicable. */
export const hireServiceInterestOptions = [
  { value: '', label: 'Select a service (optional)' },
  ...services.offerings.map((offering) => ({
    value: offering.id,
    label: offering.title,
  })),
] as const

export const hireForm = {
  actionUrl: formspreeEndpoint,
  method: 'POST' as const,
}

export const community = {
  headline: 'Stay in the loop without another noisy feed',
  body: 'Short project notes, drops, and occasional live build sessions.',
  joinCta: {
    label: 'Coming soon',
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
      'Start a BOTNIST project: staff AI assessment, agent-native product builds, or implementation from your report. Plain-language form for goals, stack, budget, and timeline.',
    path: '/hire',
  },
} satisfies Record<string, RouteSeo>