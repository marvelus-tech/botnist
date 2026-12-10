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
  /** Raster preferred for social crawlers; defaults to site.ogImage */
  ogImage?: string
}

export type StaffAssessmentFeature = {
  part?: string
  title: string
  body: string
  imageSrc: string
  imageAlt: string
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

export type FaqItem = {
  question: string
  answer: string
  imageSrc?: string
  imageAlt?: string
  cta?: { label: string; href: string; external?: boolean }
}

export type FaqBlock = {
  eyebrow: string
  title: string
  intro: string
  items: FaqItem[]
}

export type StaffAssessmentPageContent = {
  hero: {
    headline: string
    aside: string
    imageSrc: string
    imageAlt: string
  }
  chips: string[]
  problem: {
    headline: string
    body: string
    points: string[]
  }
  valueIntro: {
    eyebrow: string
    headline: string
    body: string
    secondaryCtaLabel: string
    secondaryCtaHref: string
  }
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
  pricing: {
    headline: string
    range: string
    body: string
    steps: string[]
    timeline: string
    guarantee: string
    reportNote: string
    creditNote: string
  }
  faqs: FaqItem[]
  stats: StaffAssessmentStat[]
  trust: {
    imageSrc: string
    imageAlt: string
    columns: StaffAssessmentTrustColumn[]
  }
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
    'Evidence-driven business solutions from the frontier: staff assessment, agent-native builds, and delivery in plain language.',
  // TODO: set before launch
  canonicalUrl: 'https://botnist.com',
  ogImage: '/og-card.svg',
  metaWhat: 'Evidence-driven solutions from the frontier',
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
    priceLabel: 'From $1,500 by headcount',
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
        'We talk to the people doing the work, put a dollar figure on every repeat task, then deliver a ranked findings report and a working demo on your real paperwork. Free if we cannot find at least 10 hours per week of savings.',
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
    },
    {
      id: 'implementation',
      title: 'From report to shipped',
      summary:
        'Take the top priorities from your assessment into working automations, integrations, or internal tools. For teams that need the deck to become delivery, not another slide.',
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
    aside:
      'Deep dive where the work happens. Staff input to leadership findings.',
    imageSrc: '/assessment/hero.webp',
    imageAlt:
      'Hands and laptop on a busy desk between colleagues during a staff assessment, small BOTNIST wordmark on the sweater of the colleague across the table, notes and mugs, white-brick office',
  },
  chips: ['Interview staff', 'Prioritised findings', 'Leadership readout', 'Demo on your docs'],
  problem: {
    headline: 'Start with one business problem, not an AI shopping list.',
    body:
      'Most owners sense lost time. Few can map it. The people doing quoting, chasing, and data entry usually know. They rarely get asked.',
    points: [
      'Long quotes and proposals rebuilt from scratch every time.',
      'Customer requests scattered across email, phone, and chat with no single trail.',
      'The same details typed into spreadsheets, CRM, and accounting software.',
      "Follow-up that lives in memory, sticky notes, or someone's inbox instead of a system.",
    ],
  },
  valueIntro: {
    eyebrow: 'Staff AI assessment',
    headline: 'Clear priorities before a big AI build',
    body:
      'We talk to your team, synthesise what we hear into a leadership-ready findings report, and finish with a presentation plus one working demo on redacted paperwork. For founders and growing teams who want evidence, not guesswork.',
    secondaryCtaLabel: 'See the three parts',
    secondaryCtaHref: '#how-it-works',
  },
  wideBand: {
    imageSrc: '/assessment/band-office.webp',
    imageAlt:
      'Wide view of an open-plan office with oak desks, plants, and window light in a white-brick workspace',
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
          'A short survey and confidential conversations by role. We learn what actually happens in a week, not what the process diagram says.',
        imageSrc: '/assessment/part-01-interview.webp',
        imageAlt:
          'Two colleagues at a desk in conversation during a staff interview, one in a BOTNIST tee taking notes',
      },
      {
        part: 'Part 2',
        title: 'Findings report',
        body:
          'Repeat work summarised and prioritised for leadership. Grouped by task and role. No names in the report.',
        imageSrc: '/assessment/part-02-report-desk.webp',
        imageAlt:
          'Candid desk photo of an Assessment Report cover sheet with slogan Know where to start beside a laptop',
      },
      {
        part: 'Part 3',
        title: 'Findings presentation and demo',
        body:
          'We walk your leadership through the priorities and show one working demo on your own redacted paperwork.',
        imageSrc: '/assessment/part-03-presentation.webp',
        imageAlt:
          'Front-row phone snapshot of a mixed audience watching a presenter gesture at soft slides',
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
    ownerNote: 'For you, that means honest input, not guarded answers.',
  },
  pricing: {
    headline: 'Start with the assessment',
    range: '$1,500 to $6,000 by headcount',
    body:
      'We interview people doing the work, map high-volume workflows, and rank where automation saves hours and dollars. Bigger teams mean more interviews and a wider map.',
    steps: [
      'Short staff survey plus confidential role interviews.',
      'Ranked findings report grouped by task and role, with no names.',
      'Leadership readout with top opportunities, what to build first, and expected return before a bigger commitment.',
      'Working demo on your redacted paperwork during the readout.',
    ],
    timeline:
      'Typical engagement runs about two weeks from kickoff to readout. Scope scales with headcount.',
    guarantee:
      'If we cannot find ways to save at least 10 hours per week, the assessment is free.',
    reportNote:
      'The roadmap and report are yours to keep whether or not you hire us for build.',
    creditNote:
      'If you continue into monthly build and support, your assessment fee credits toward the first month.',
  },
  faqs: [
    {
      question: 'What happens in the assessment?',
      answer:
        'We run a short staff survey and confidential chats by role, map how work actually moves through your week, and rank repeat tasks by hours and cost. You get a leadership readout with top opportunities, build order, and expected return before any bigger commitment, plus a demo on redacted paperwork. Staff time is usually a survey plus one role conversation; owners join one coordination call.',
      imageSrc: '/assessment/part-03-presentation.webp',
      imageAlt:
        'Front-row phone snapshot of a mixed audience watching a presenter gesture at soft slides',
    },
    {
      question: 'Does the assessment include implementation?',
      answer:
        'No. The assessment is a standalone engagement: interviews, ranked findings, readout, and demo. Implementation is a separate hire path if you want us to build after you see the numbers.',
      imageSrc: '/assessment/mock-report.webp',
      imageAlt: 'Assessment report cover sheet beside a laptop on a desk',
    },
    {
      question: 'What if you cannot find enough savings?',
      answer:
        'If we cannot find ways to save at least 10 hours per week, the assessment is free. We still aim to deliver a clear readout on what we found; the fee guarantee removes the risk of paying for vague advice.',
    },
    {
      question: 'Do we keep the report if we do not hire you?',
      answer:
        'Yes. The findings report and roadmap are yours to keep and to use with any team. There is no obligation to implement with BOTNIST.',
      cta: { label: 'Book assessment', href: staffAssessmentBookHref },
    },
  ],
  stats: [
    { value: '3', label: 'Parts: survey, report, presentation' },
    { value: 'No names', label: 'In the findings report' },
    { value: 'Your docs', label: 'Demo on redacted paperwork' },
  ],
  trust: {
    imageSrc: '/assessment/trust-desk.webp',
    imageAlt:
      'Close-up of a desk with folders, a phone, and paperwork in the same office, suggesting confidential work',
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
  finalCta: {
    headline: 'Book an assessment',
    body:
      'Talk to us about scope and timing. You get staff input, a findings report, a leadership readout, and one demo on your paperwork.',
    priceHint: '$1,500 to $6,000 by headcount',
  },
  bookCta: {
    label: 'Book assessment',
    href: staffAssessmentBookHref,
  },
} satisfies StaffAssessmentPageContent

export const homeHero = {
  imageSrc: '/home/hero-overhead.webp',
  imageAlt:
    'Overhead view of three people around a low office table, one presenting a laptop chart while another takes notes.',
  subline:
    'We assist businesses through evidence-driven business solutions from the frontier.',
  primaryCta: {
    label: 'Read assessment',
    href: '/assessment',
  },
} as const

export type HomeStatementBotColor = 'orange' | 'green' | 'blue'
export type HomeStatementBotFacing = 'left' | 'right'

export type HomeStatementSegment =
  | { type: 'text'; value: string }
  | {
      type: 'bot'
      color: HomeStatementBotColor
      facing?: HomeStatementBotFacing
    }

export const homeStatement = {
  segments: [
    { type: 'text', value: 'Your leadership story sounds certain. ' },
    { type: 'bot', color: 'orange', facing: 'left' },
    {
      type: 'text',
      value:
        ' Staff paperwork usually tells a different one. We find the gap between ego and ',
    },
    { type: 'bot', color: 'green', facing: 'right' },
    { type: 'text', value: ' evidence, rank what repeat work actually ' },
    { type: 'bot', color: 'blue', facing: 'right' },
    { type: 'text', value: ' costs, and ship automations your team will use.' },
  ],
} as const satisfies { segments: readonly HomeStatementSegment[] }

export const productsSection = {
  eyebrow: 'Start here',
} as const

export const homeFaqs: FaqBlock = {
  eyebrow: 'FAQ',
  title: 'Questions owners ask before they hire us',
  intro:
    'Straight answers on how we work, what an assessment covers, and when it makes sense to build. Open a row for detail; most teams start with the assessment path.',
  items: [
    {
      question: 'What does BOTNIST actually do?',
      answer:
        'We help growing teams find repeat work that eats hours, then automate the parts worth fixing. That usually starts with staff interviews and a ranked findings report, then optional build if the numbers justify it.',
      imageSrc: '/assessment/trust-desk.webp',
      imageAlt:
        'Close-up of a desk with folders, a phone, and paperwork suggesting confidential operational work',
    },
    {
      question: 'How do engagements usually start?',
      answer:
        'Most owners book a staff assessment first. We talk to people doing the work, map workflows, and return a leadership readout with priorities and a demo on redacted paperwork. Build and ongoing support are separate if you want us to implement after you see the evidence.',
      cta: { label: 'See services', href: '#hire' },
    },
    {
      question: 'Assessment only, or implementation too?',
      answer:
        'The assessment is standalone: survey, confidential role chats, findings report, readout, and one demo. Implementation is a different hire path once you have ranked opportunities and expected return.',
      cta: { label: 'Staff assessment', href: '/assessment' },
    },
    {
      question: 'Is staff input confidential?',
      answer:
        'Yes. Interviews stay between your team and ours. Findings are grouped by task and role with no names in the report. Leadership gets priorities and hours saved, not a performance review.',
    },
    {
      question: 'Remote or on site?',
      answer:
        'We are remote-first: surveys, interviews, and working sessions run online by default. We can join on site when seeing paperwork and handoffs in person sharpens the map.',
    },
    {
      question: 'Who is this a fit for?',
      answer:
        'Founders and operators with real repeat work in quoting, inbox chasing, data entry, and follow-up. If you already know exactly what to build, you may skip straight to hire. If you need evidence first, start with assessment.',
      cta: { label: 'Book assessment', href: staffAssessmentBookHref },
    },
  ],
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
    title: 'BOTNIST | Staff assessment and agent-native builds',
    description:
      'Evidence-driven business solutions from the frontier. BOTNIST: staff assessment, ranked repeat work in dollars, agent-native builds, and delivery.',
    path: '/',
  },
  privacy: {
    title: 'Privacy | BOTNIST',
    description:
      'Privacy policy for botnist.com: how we handle contact form messages, outbound links, and analytics. Updated with final tooling choices before the public launch.',
    path: '/privacy',
  },
  hire: {
    title: 'Hire | BOTNIST',
    description:
      'Start a BOTNIST project: staff assessment, agent-native product builds, or implementation after your report. Plain form for goals, stack, budget, and timeline.',
    path: '/hire',
  },
  staffAssessment: {
    title: 'Staff AI & Automation Assessment | BOTNIST',
    description:
      'Staff AI assessment: confidential interviews, ranked findings (no names), readout and demo on your docs. $1,500 to $6,000. Free if under 10 hours per week found.',
    path: '/assessment',
    ogImage: '/assessment/hero.webp',
  },
  fieldNotes: {
    title: 'Field Notes | BOTNIST',
    description:
      'Field Notes from BOTNIST: practical articles on AI agents, evals, and automation. Expert guidance for teams building agent-native products, free to read.',
    path: '/field-notes',
  },
} satisfies Record<string, RouteSeo>

/** Hire form only: not listed on homepage service cards. */
export const supplementalHireInterestOptions = [
  { value: 'agent-evals-program', label: 'Agent evals program' },
] as const