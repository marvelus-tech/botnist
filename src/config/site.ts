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

export type StaffAssessmentFeature = {
  title: string
  body: string
}

export type StaffAssessmentStat = {
  value: string
  label: string
}

export type StaffAssessmentTrustColumn = {
  eyebrow: string
  title: string
  body: string
}

export type StaffAssessmentScenario = {
  role: string
  problem: string
  surfaced: string
  outcome: string
}

export type StaffAssessmentPageContent = {
  hero: {
    headline: string
    subline: string
    imageSrc: string
    imageAlt: string
  }
  chips: string[]
  valueIntro: {
    eyebrow: string
    headline: string
    body: string
    secondaryCtaLabel: string
    secondaryCtaHref: string
  }
  visual: {
    imageSrc: string
    imageAlt: string
    caption: string
  }
  outcomeQuote: string
  wideBand: {
    imageSrc: string
    imageAlt: string
  }
  splitFeatures: {
    id: string
    items: StaffAssessmentFeature[]
  }
  stats: StaffAssessmentStat[]
  trust: {
    imageSrc: string
    imageAlt: string
    columns: StaffAssessmentTrustColumn[]
  }
  scenarios: StaffAssessmentScenario[]
  finalCta: {
    headline: string
    body: string
    priceHint: string
  }
  bookCta: {
    label: string
    href: string
  }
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
    href: '/assessment',
    ctaLabel: 'Read more',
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
        label: 'Read more',
        href: '/assessment',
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

export const staffAssessmentBookHref = '/hire?interest=staff-assessment' as const

export const staffAssessmentPage = {
  hero: {
    headline: 'For teams buried in repeat work',
    subline:
      'Melbourne-based interviews with the people on the tools, dollar-mapped tasks, and a demo on your real paperwork.',
    imageSrc: '/assessment/hero.webp',
    imageAlt: 'Team collaborating at a desk, warm office light, planning session',
  },
  chips: ['Interview staff', 'Dollar-map tasks', 'Rank priorities', 'Demo on your docs'],
  valueIntro: {
    eyebrow: 'Staff AI assessment',
    headline: 'The assessment behind clearer AI decisions',
    body:
      'We sit with the people doing the work, put a dollar figure on every repeat task, and leave you with a ranked findings report plus something you can click on your paperwork. Built for founders and teams from 1 to many staff.',
    secondaryCtaLabel: 'See how it works',
    secondaryCtaHref: '#how-it-works',
  },
  visual: {
    imageSrc: '/assessment/mock-report.webp',
    imageAlt: 'Sample layout of a ranked findings report with task costs and a demo wireframe',
    caption: 'Illustrative report layout: your version uses your tasks and numbers.',
  },
  outcomeQuote:
    'Every repeat task in dollars, ranked, with something you can click on the paperwork your team already uses.',
  wideBand: {
    imageSrc: '/assessment/band-office.webp',
    imageAlt: 'Wide view of a modern workspace with desks and natural light',
  },
  splitFeatures: {
    id: 'how-it-works',
    items: [
      {
        title: 'Talk to the people doing the work',
        body:
          'Short interviews on site or remote. We learn what actually happens in a day, not what the process diagram says.',
      },
      {
        title: 'Map cost and pain',
        body:
          'Each repeat task gets time and dollar estimates so leadership can compare fixes without guessing.',
      },
      {
        title: 'Leave with a demo',
        body:
          'A working demo on your paperwork shows what better looks like before you commit to a big build.',
      },
    ],
  },
  stats: [
    { value: '1', label: 'Ranked findings report' },
    { value: '1', label: 'Working demo on your paperwork' },
    { value: '1 to many', label: 'Team sizes we work with' },
  ],
  trust: {
    imageSrc: '/assessment/trust-desk.webp',
    imageAlt: 'Desk with paperwork and phone, suggesting confidential client work',
    columns: [
      {
        eyebrow: 'Confidentiality',
        title: 'Sensitive by default',
        body: 'Interviews stay between your team and ours. Findings are for your leadership, not a vendor funnel.',
      },
      {
        eyebrow: 'On site',
        title: 'Real context',
        body: 'We watch how work moves through paper, inboxes, and tools so recommendations match reality.',
      },
      {
        eyebrow: 'Melbourne',
        title: 'Local delivery',
        body: 'Based in Melbourne. Same timezone, straightforward scheduling, no offshore handoff for the assessment.',
      },
    ],
  },
  scenarios: [
    {
      role: 'Operations lead',
      problem: 'Staff retyped the same client details into three systems every week.',
      surfaced: 'Hours mapped to dollars; intake and CRM updates ranked as the top two fixes.',
      outcome: 'Leadership had a short list with ROI, not a generic AI slide deck.',
    },
    {
      role: 'Founder',
      problem: 'Too many “we should automate something” opinions, no shared picture of cost.',
      surfaced: 'Repeat admin work quantified across a team of four.',
      outcome: 'One demo on real forms made the first project obvious.',
    },
    {
      role: 'Practice manager',
      problem: 'Reception and back office drowned in follow-ups and filing.',
      surfaced: 'Reminder and filing loops scored highest on pain and annualized cost.',
      outcome: 'Report separated quick wins from longer integrations.',
    },
  ],
  finalCta: {
    headline: 'The right first step can change how you spend on AI',
    body: 'Book the assessment when you want numbers, priorities, and a demo before any large build.',
    priceHint: 'From A$1,500 by headcount',
  },
  bookCta: {
    label: 'Book assessment',
    href: staffAssessmentBookHref,
  },
} satisfies StaffAssessmentPageContent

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
  staffAssessment: {
    title: 'Staff AI & Automation Assessment | BOTNIST',
    description:
      'Melbourne staff AI assessment: interviews, dollar-mapped repeat tasks, ranked report, and a demo on your paperwork. Teams from 1 to many. From A$1,500 by headcount.',
    path: '/assessment',
  },
} satisfies Record<string, RouteSeo>