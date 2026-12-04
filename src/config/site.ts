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
  part?: string
  title: string
  body: string
}

export type StaffAssessmentMethodStep = {
  title: string
  body: string
}

export type StaffAssessmentJourneyStep = {
  title: string
  subtitle: string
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
  problem: {
    headline: string
    body: string
    points: string[]
  }
  method: {
    eyebrow: string
    headline: string
    steps: StaffAssessmentMethodStep[]
  }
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
    eyebrow: string
    headline: string
    items: StaffAssessmentFeature[]
  }
  tasksNotJobs: {
    headline: string
    intro: string
    bullets: string[]
    ownerNote: string
  }
  dollarMethod: {
    headline: string
    formula: string
    bullets: string[]
    example: string
    honesty: string
  }
  journey: {
    id: string
    eyebrow: string
    headline: string
    steps: StaffAssessmentJourneyStep[]
  }
  pricing: {
    headline: string
    range: string
    body: string
    creditNote: string
  }
  stats: StaffAssessmentStat[]
  exclusions: {
    headline: string
    items: string[]
    disclaimer: string
  }
  measured: {
    headline: string
    body: string
  }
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
      'We ask the people doing the work, put a dollar figure on every repeat task, then deliver a ranked findings report and a working demo on your paperwork. For teams from 1 to many staff.',
    priceLabel: 'From A$1,500 by headcount',
    href: '/assessment',
    ctaLabel: 'Read more',
  },
]

export const services = {
  headline: 'Assessment, build, and delivery for teams that run on paperwork',
  subline:
    'For founders and teams from 1 to many staff: find repeat work in dollars, ship agent-native product, or turn the report into live tools.',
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
    headline: 'Ask the people doing the work',
    subline:
      'We find where your team loses time, put a dollar figure on every repeat task, and leave you with ranked priorities plus a demo on your paperwork.',
    imageSrc: '/assessment/hero.webp',
    imageAlt: 'Team collaborating at a desk, warm office light, planning session',
  },
  chips: ['Interview staff', 'Dollar-map tasks', 'Rank priorities', 'Demo on your docs'],
  problem: {
    headline: 'Most owners sense lost time. Few can see where.',
    body: 'The people doing the work usually know. They rarely get asked.',
    points: [
      'Reviews often start and stop with the owner.',
      'People doing quoting, chasing, and data entry rarely walk anyone through their day.',
    ],
  },
  method: {
    eyebrow: 'How we operate',
    headline: 'Two moves. That is the whole method.',
    steps: [
      {
        title: 'Interview the people doing the work',
        body: 'Short survey plus an initial chat by staff role. We learn what actually happens in a week, not what the process diagram says.',
      },
      {
        title: 'Show leadership time and money',
        body: 'We turn what your team tells us into hours and dollars per repeat task, ranked so you can see which fixes are worth paying for.',
      },
    ],
  },
  valueIntro: {
    eyebrow: 'Staff AI assessment',
    headline: 'The assessment behind clearer AI decisions',
    body:
      'We ask staff where the week goes, map every repeat task to dollars, and deliver a ranked findings report plus one working demo on your redacted paperwork. Built for founders and teams from 1 to many staff.',
    secondaryCtaLabel: 'See the three parts',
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
    eyebrow: 'Deliverables',
    headline: 'Three parts',
    items: [
      {
        part: 'Part 1',
        title: 'Staff questionnaire and role chats',
        body:
          'About five minutes per person on a short survey, then an initial chat by staff role from about fifteen minutes depending on activities and complexity. More complex or higher-risk tasks may need a separate session. Chats can use an AI note-taker so nobody has to scribble notes.',
      },
      {
        part: 'Part 2',
        title: 'Findings report',
        body:
          'Every repeat task with times per week, minutes each, hours per year, and dollars per year, ranked by value. Grouped by task and role. No names.',
      },
      {
        part: 'Part 3',
        title: 'Findings presentation and demo',
        body:
          'We walk your leadership through the ranked list and show one working demo built on your own redacted paperwork, such as a quote or invoice.',
      },
    ],
  },
  tasksNotJobs: {
    headline: 'Tasks, not jobs',
    intro:
      'When staff worry about their jobs, honest answers dry up. Every chat opens the same way: this is about tasks, not jobs, and nobody is being assessed.',
    bullets: [
      'Answers are grouped by task and role, never by name.',
      'The goal is to remove grunt work so people can do more interesting work.',
      'Time cost to staff: a short survey and an initial chat by role. One coordination call for the owner.',
    ],
    ownerNote: 'For you, that means honest numbers, not guarded ones.',
  },
  dollarMethod: {
    headline: 'Every repeat task becomes a dollar figure',
    formula:
      'For each task: times per week × minutes each × your pay rate × 52 weeks = dollars per year.',
    bullets: [
      'We ask about how many times a week and how many minutes each. Counting events works better than guessing annual hours.',
      'We use your pay rates when you share them. If you prefer not to, we agree a sensible rate with you.',
    ],
    example:
      'Illustrative only: ten quotes a week at about sixty minutes each is ten hours a week, about 520 hours a year. At A$54 an hour that is about A$28,000 a year on that task alone.',
    honesty:
      'Recovered time is capacity, not cash, until spend stops, a hire is avoided, or waiting work gets cleared.',
  },
  journey: {
    id: 'journey',
    eyebrow: 'Your path',
    headline: 'Four steps from first chat to optional build',
    steps: [
      {
        title: 'Short fit chat',
        subtitle: 'About ten minutes',
        body: 'We confirm scope, timing, and whether staff-level assessment is the right first step.',
      },
      {
        title: 'Paid assessment',
        subtitle: 'Questionnaire, interviews, report',
        body: 'Your team completes the survey and chats. We produce the ranked findings report.',
      },
      {
        title: 'Findings presentation',
        subtitle: 'Ranked list and working demo',
        body: 'Leadership sees the numbers and clicks through one demo on your paperwork.',
      },
      {
        title: 'Optional ongoing build',
        subtitle: 'Only if you want it',
        body: 'Monthly implementation and support scoped from what the assessment found. You choose what to fix with the numbers in front of you.',
      },
    ],
  },
  pricing: {
    headline: 'Start with the assessment',
    range: 'A$1,500 to A$6,000 by headcount',
    body: 'Priced in AUD ex GST. Bigger teams mean more interviews.',
    creditNote:
      'If you continue into monthly build and support, your assessment fee credits toward the first month.',
  },
  stats: [
    { value: '3', label: 'Parts: survey, report, presentation' },
    { value: 'No names', label: 'In the findings report' },
    { value: '~15 min', label: 'Per role guide for the initial chat' },
  ],
  exclusions: {
    headline: 'What is not included',
    items: [
      'Software licences and subscriptions',
      'API, model, and usage charges',
      'Notification and message delivery costs',
      'Large custom builds outside agreed scope',
      'Legal or cyber security advice (use your lawyer or security specialist)',
    ],
    disclaimer: 'Plain list up front so there are fewer surprises later.',
  },
  measured: {
    headline: 'Measured, not assumed',
    body:
      'When you move from assessment into build, we baseline time and volume on real work before launch, then re-measure at 30, 60, and 90 days. Hours only count as dollars when spend stops, a hire is avoided, or backlog clears.',
  },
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
        eyebrow: 'Delivery',
        title: 'Remote-first',
        body: 'Interviews and working sessions run remotely by default. Direct delivery from our team, with optional on-site when seeing your workflow in person sharpens the report.',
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
    headline: 'Book when you want numbers before a big build',
    body:
      'Get a ranked report, honest staff input, and one demo on your paperwork. Optional monthly build after that, scoped from the findings.',
    priceHint: 'A$1,500 to A$6,000 by headcount (AUD ex GST)',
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
      'Ask staff where time goes. Dollar-mapped repeat tasks, a ranked findings report with no names, and a demo on your paperwork. Teams from 1 to many. A$1,500 to A$6,000 by headcount.',
    path: '/assessment',
  },
} satisfies Record<string, RouteSeo>