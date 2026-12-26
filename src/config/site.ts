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
  timeReclaimDiagram: {
    headline: string
    subcopy: string
    legendRote: string
    legendStrategic: string
    columnToday: string
    columnAfter: string
    hourRangeLabel: string
    productivityBlockLabel: string
    railClockLabel: string
    railHeading: string
    railTasks: string
    railAgentsLabel: string
    railNote: string
    longDescription: string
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
    fieldNoteLink: { href: string; label: string; leadIn: string }
  }
  pricing: {
    headline: string
    range: string
    body: string
    steps: string[]
    buyerJourney: string[]
    timeline: string
    guarantee: string
    reportNote: string
    creditNote: string
  }
  sampleReportCta: {
    headline: string
    body: string
    href: string
    label: string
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

/** Shared copy constants (use across pages, SEO, and manifests). */
export const GUARANTEE =
  'If we cannot find ways to save at least 10 hours per week, the assessment is free.' as const

export const businessAssessmentOfferName = 'Business Assessment' as const

export const publicPricingLabel = 'From $1,500' as const

export const primaryCta = {
  label: 'Book a chat',
  href: '/hire',
} as const

export const icpSummary =
  'US mid-market operations teams (40 to 400 employees) in manufacturing, distribution, logistics, construction, and industrial operations on Sage, Epicor, NetSuite, and similar ERPs.' as const

export const site = {
  name: 'BOTNIST',
  wordmark: 'BOTNIST',
  description:
    'Evidence-driven automation for US mid-market ops: confidential Business Assessment, ranked repeat work in dollars, custom builds after your report, and measured ongoing support.',
  // TODO: set before launch
  canonicalUrl: 'https://botnist.com',
  ogImage: '/og-card.png',
  metaWhat: 'Business Assessment and order-entry automation for mid-market ops',
  metaWho: icpSummary,
} as const

export const social = {
  instagramUrl: 'https://www.instagram.com/thebotnist/',
  instagramHandle: '@THEBOTNIST',
  xUrl: 'https://x.com/Botnists',
  xHandle: '@Botnists',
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
    name: businessAssessmentOfferName,
    summary:
      'We ask the people doing the work, put a dollar figure on every repeat task, then deliver a ranked findings report and a working demo on your paperwork. Built for teams from about 40 to 400 employees.',
    priceLabel: publicPricingLabel,
    href: '/assessment',
    ctaLabel: 'Read more',
  },
]

export const services = {
  headline: 'Free chat, Business Assessment, build, and support',
  subline:
    'For mid-market ops leaders tired of retyping paperwork into ERP: start with a free intro chat, run a paid Business Assessment when you want evidence, then optional custom build and ongoing support.',
  offerings: [
    {
      id: 'intro-chat',
      title: 'Free intro chat',
      summary:
        'Tell us your ERP, order volume, and where paperwork jams. We reply with sensible next steps and whether a Business Assessment is the right first move.',
      cta: {
        label: primaryCta.label,
        href: primaryCta.href,
      },
    },
    {
      id: 'staff-assessment',
      title: businessAssessmentOfferName,
      summary:
        `We talk to the people doing the work, put a dollar figure on every repeat task, then deliver a ranked findings report and a working demo on your real paperwork. ${GUARANTEE}`,
      cta: {
        label: 'Read more',
        href: '/assessment',
      },
    },
    {
      id: 'implementation',
      title: 'Custom build after assessment',
      summary:
        'Take the top priorities from your Business Assessment into working automations, integrations, or internal tools. Scoped after you see ranked hours, dollars, and the demo on your docs.',
    },
    {
      id: 'ongoing-build-support',
      title: 'Ongoing build, training, and emerging technology support',
      summary:
        'Monthly support after go-live: extend what we built, train your team as workflows change, and stay alongside you on new automation and AI tools so you are not guessing alone. Assessment fee credits toward the first month if you continue.',
      cta: {
        label: 'How we measure results',
        href: '/results',
      },
    },
  ] satisfies ServiceOffering[],
  primaryCta,
  secondaryCta: {
    label: businessAssessmentOfferName,
    href: '/assessment',
  },
} satisfies {
  headline: string
  subline: string
  offerings: ServiceOffering[]
  primaryCta: ServiceCta
  secondaryCta?: ServiceCta
}

export const staffAssessmentBookHref = '/hire?interest=staff-assessment' as const

export const dollarMaths = {
  eyebrow: 'Show the math',
  headline: 'Repeat work has a number on it',
  formula:
    'Times per week × minutes each × pay rate × 52 weeks = dollars per year. We count events with your team, not vague annual guesses.',
  honesty:
    'Recovered time is real capacity, but dollars only land when spend stops, a hire is avoided, or waiting work gets done. We say so in the report.',
  example: {
    label: 'Illustrative task',
    timesPerWeek: '12',
    minutes: '8',
    annualHours: '~83 hrs',
    note: 'Ranked beside other repeat work in your findings report.',
  },
} as const

export type IndustryCard = {
  id: string
  title: string
  hook: string
  href?: string
  linkLabel?: string
}

export const industries = {
  eyebrow: 'Industries',
  headline: 'Where repeat paperwork shows up',
  items: [
    {
      id: 'manufacturing',
      title: 'Manufacturing',
      hook: 'Customer PO PDFs retyped into Epicor, Sage, or NetSuite before jobs release',
      href: '/manufacturing',
      linkLabel: 'Manufacturing guide',
    },
    {
      id: 'distribution',
      title: 'Distribution',
      hook: 'Wholesale order desks intake PDF POs when EDI stops at the long tail',
      href: '/distribution',
      linkLabel: 'Distribution guide',
    },
    {
      id: 'logistics',
      title: 'Logistics',
      hook:
        'Freight and dispatch teams retype BOL and POD paperwork, carrier emails, and exception updates into your TMS or ERP',
    },
    {
      id: 'construction',
      title: 'Construction',
      hook:
        'Submittals, job POs, change orders, and field-to-office packets before job cost and AP posts land in the ERP',
    },
    {
      id: 'industrial',
      title: 'Industrial operations',
      hook: 'Repeat admin between plant, warehouse, and shared services on Sage or Epicor',
    },
  ] satisfies IndustryCard[],
  other: {
    title: 'Something else?',
    hook: 'If the work repeats every week, the assessment still fits.',
    cta: { label: 'Tell us your context', href: '/hire' },
  },
} as const

export type IndustryShowcasePanel = {
  id: string
  index: string
  title: string
  metaPrimary: string
  metaSecondary: string
  roleLine: string
  solutions: readonly string[]
  benefit: string
  href: string
  linkLabel?: string
  imageSrc: string
  imageAlt: string
}

export const industryShowcase = {
  eyebrow: industries.eyebrow,
  headline: industries.headline,
  subline:
    'Order entry and review-first intake for manufacturing, distribution, logistics, construction, and field-service teams still moving PDF paperwork into ERP.',
  gtmPanelIds: [
    'manufacturing',
    'distribution',
    'food-distribution',
    'parts-distribution',
    'logistics',
    'construction',
  ] as const,
  panels: [
    {
      id: 'manufacturing',
      index: '01',
      title: 'Manufacturing',
      metaPrimary: 'Customer PO PDF',
      metaSecondary: 'ERP order desk',
      roleLine: 'Make-to-order and make-to-stock',
      solutions: ['Read, check, approve queue', 'Order entry hours calculator', businessAssessmentOfferName],
      benefit: 'Fewer keystrokes before jobs release to the floor.',
      href: '/manufacturing',
      imageSrc: '/assessment/part-02-report-desk.webp',
      imageAlt:
        'Candid desk photo of an Assessment Report cover sheet with slogan Know where to start beside a laptop',
    },
    {
      id: 'distribution',
      index: '02',
      title: 'Distribution',
      metaPrimary: 'Wholesale intake',
      metaSecondary: 'Long-tail PDF POs',
      roleLine: 'When EDI ends at the big accounts',
      solutions: ['Order entry hub', 'EDI vs human review', 'Sample order entry workflow'],
      benefit: 'Clean sales orders before picks ship on the non-EDI volume.',
      href: '/distribution',
      imageSrc: '/assessment/trust-desk.webp',
      imageAlt:
        'Close-up of a desk with folders, a phone, and paperwork in the same office, suggesting confidential work',
    },
    {
      id: 'food-distribution',
      index: '03',
      title: 'Food distribution',
      metaPrimary: 'Catch weight',
      metaSecondary: 'Cut-off windows',
      roleLine: 'Perishable routes and promo lines',
      solutions: ['Review-first PO intake', 'Hours calculator', 'Food vertical guide'],
      benefit: 'Verify weight and dating in the queue, not on the dock rush.',
      href: '/distribution/food',
      imageSrc: '/assessment/band-office.webp',
      imageAlt:
        'Wide view of an open-plan office with oak desks, plants, and window light in a white-brick workspace',
    },
    {
      id: 'parts-distribution',
      index: '04',
      title: 'Parts distribution',
      metaPrimary: 'Supersessions',
      metaSecondary: 'Branch stock checks',
      roleLine: 'Counter and warehouse desks',
      solutions: ['Review-first intake', 'ERP guides', businessAssessmentOfferName],
      benefit: 'Fix alternates before ERP post, not during the counter rush.',
      href: '/distribution/parts',
      imageSrc: '/home/hero-overhead.webp',
      imageAlt:
        'Overhead view of three people around a low office table, one presenting a laptop chart while another takes notes.',
    },
    {
      id: 'logistics',
      index: '05',
      title: 'Logistics',
      metaPrimary: 'Freight paperwork',
      metaSecondary: 'BOL and POD',
      roleLine: 'Dispatch and carrier exceptions',
      solutions: ['Review-first document intake', businessAssessmentOfferName, 'Book a chat'],
      benefit: 'Fewer retypes between carrier email, shared folders, and your TMS or ERP.',
      href: staffAssessmentBookHref,
      linkLabel: 'Book a chat',
      imageSrc: '/assessment/trust-desk.webp',
      imageAlt:
        'Close-up of a desk with folders, a phone, and carrier paperwork in the same office, suggesting dispatch operations',
    },
    {
      id: 'construction',
      index: '06',
      title: 'Construction',
      metaPrimary: 'Job paperwork',
      metaSecondary: 'Submittals and change orders',
      roleLine: 'Field to office handoff',
      solutions: ['Review-first intake', 'Hours calculator', businessAssessmentOfferName],
      benefit: 'Catch missing job PO and change-order detail before cost and AP posts.',
      href: staffAssessmentBookHref,
      linkLabel: 'Book a chat',
      imageSrc: '/assessment/part-01-interview.webp',
      imageAlt:
        'Two colleagues at a desk in conversation with job paperwork and a laptop between them in a white-brick office',
    },
  ] satisfies IndustryShowcasePanel[],
} as const

export const industryContextFaq = {
  headline: 'Logistics, construction, and field-service paperwork',
  intro:
    'Same assessment when the repeat work is dispatch packets, job folders, or service invoices, not only wholesale POs.',
  items: [
    {
      question: 'Logistics and freight dispatch?',
      answer:
        'We map BOL and POD intake, carrier email threads, rate exceptions, and status updates your team retypes into a TMS or ERP. The Business Assessment ranks that repeat work in hours and dollars before any integration build.',
    },
    {
      question: 'Construction and industrial field work?',
      answer:
        'Submittals, job purchase orders, change orders, and field photos often land as PDFs and email before they hit job cost or AP. We interview project coordinators and field admins, then design review-first intake that respects your existing ERP rules.',
    },
    {
      question: 'Field service and dual-system shops?',
      answer:
        'Teams on ServiceTitan, QuickBooks, or similar pairs still lose hours on duplicate entry and invoice matching. We scope one bounded workflow first, often dispatch or AP paperwork, before expanding.',
    },
    {
      question: 'Manufacturing and distribution still covered?',
      answer:
        'Yes. Guides for manufacturing, distribution, food, and parts distribution remain the deep dives. Logistics and construction sit on the same evidence path: sample workflow, ranked assessment, optional build.',
    },
  ],
} as const

export const erpFitBlock = {
  eyebrow: 'ERP fit',
  headline: 'How it fits your ERP',
  steps: [
    'Read incoming purchase orders, vendor invoices, and dispatch or job PDFs from the shared inbox or folder you already use.',
    'Flag exceptions such as price mismatches, credit holds, missing SKUs, or ship-to changes for your team to review and approve in one queue.',
    'Write approved entries through your ERP supported integration path without bypassing credit, allocation, or pricing rules.',
  ],
  itNote:
    'IT is involved early, not at the end: a short scoping call for sandbox or integration access, then one bounded workflow in pilot before you expand coverage.',
} as const

export const dataHandlingBlock = {
  eyebrow: 'Data handling',
  headline: 'How we handle your data',
  bullets: [
    'Redacted sample documents are enough for the Business Assessment and design phase; we do not need production volumes to map the workflow.',
    'Production workflows run in environments your IT team approves, using least-privilege credentials for each integration.',
    'Every automated write can require human approval in a review queue, with a log of who approved each entry.',
    'We do not keep customer purchase orders longer than needed for delivery and support, and we do not train public models on your business data.',
  ],
} as const

export const whoYouWorkWith = {
  headline: 'Who you will work with',
  briefOnHome:
    'Founder-led engineering and operations automation for industrial teams across the US and Australia. You talk to the people who scope, build, and support your workflows.',
  intro:
    'Founder-led engineering and operations automation team working with industrial teams across the US and Australia.',
  directDelivery:
    'You work directly with the people scoping, building, and supporting your workflows, not a sales layer handing off to junior staff.',
  honestScope: {
    beforeSampleWorkflow:
      'We do not paste logo walls or invented case studies. You see the working pattern up front on our',
    betweenLinks: 'and',
    beforeAssessment: 'pages, and every engagement starts with a measurable',
    afterAssessment: '.',
  },
} as const

export type ApproachStep = { number: string; title: string; body: string }

export const approachSteps = {
  eyebrow: 'Approach',
  headline: 'How we choose what to do first',
  items: [
    { number: '01', title: 'Look.', body: 'We start with how the work really runs, not with a tool catalog.' },
    { number: '02', title: 'Count.', body: 'We put hours and dollars on what we find, with plain assumptions.' },
    { number: '03', title: 'Rank.', body: 'The biggest, safest fix goes first when the numbers justify it.' },
    { number: '04', title: 'Prove.', body: 'We measure against the baseline we agreed before we call it done.' },
  ] satisfies ApproachStep[],
} as const

export const proofMethodology = {
  eyebrow: 'Results',
  headline: 'How we measure results',
  intro:
    'We do not paste logo walls or invented case studies. We show ranked findings, a demo on your paperwork, and a measurement plan you can hold us to.',
  remeasure: {
    headline: '30, 60, and 90 days',
    body:
      'When we build after the assessment, we agree a baseline before launch and re-check hours saved or throughput gained at 30, 60, and 90 days. If the number does not move, we fix the workflow or say the project should stop.',
  },
  honesty: {
    headline: 'When we will tell you not to buy',
    body:
      'If a simpler process, a setting in software you already pay for, or an internal conversation will do the job, we say so. If the math does not justify a project, we say that too. A smaller honest job beats a bigger one that disappoints you.',
  },
  notPromised: {
    headline: 'What we do not promise',
    bullets: [
      'Every AI headline in your industry',
      'Unlimited scope for a fixed fee without re-scoping',
      'Legal, cyber, or compliance sign-off (we flag when you need specialists)',
    ],
  },
  cta: {
    label: primaryCta.label,
    href: staffAssessmentBookHref,
  },
} as const

export type SampleReportRow = {
  rank: number
  task: string
  role: string
  timesPerWeek: string
  minutes: string
  annualDollars: string
}

export const sampleReport = {
  eyebrow: 'Sample report',
  title: 'Illustrative Business Assessment findings',
  disclaimer:
    'Sample only. No real client data. Numbers are fictional but structured the way we deliver ranked findings to leadership.',
  coverImage: '/assessment/part-02-report-desk.webp',
  coverImageAlt:
    'Candid desk photo of a Business Assessment findings report cover sheet beside a laptop on an order desk',
  summary:
    'Leadership sees repeat work ranked by annual cost, grouped by role, with no names. This sample shows the shape of Part 2 after interviews.',
  rows: [
    {
      rank: 1,
      task: 'Retype customer purchase orders from email PDF into ERP',
      role: 'Order desk',
      timesPerWeek: '28',
      minutes: '22',
      annualDollars: '$24,900',
    },
    {
      rank: 2,
      task: 'Rebuild quote packages from email threads',
      role: 'Sales coordinator',
      timesPerWeek: '18',
      minutes: '25',
      annualDollars: '$18,200',
    },
    {
      rank: 3,
      task: 'Copy job details into scheduling spreadsheet',
      role: 'Operations',
      timesPerWeek: '14',
      minutes: '12',
      annualDollars: '$9,100',
    },
    {
      rank: 4,
      task: 'Chase missing supplier paperwork',
      role: 'Admin',
      timesPerWeek: '9',
      minutes: '20',
      annualDollars: '$7,800',
    },
    {
      rank: 5,
      task: 'Status updates to customers by phone and email',
      role: 'Front desk',
      timesPerWeek: '22',
      minutes: '6',
      annualDollars: '$6,400',
    },
  ] satisfies SampleReportRow[],
  footnote:
    'Full reports include assumptions on pay rates, task definitions, and what we excluded. Demos during readout show one priority on redacted documents.',
} as const

export const honestProofTeaser = {
  eyebrow: 'Proof',
  headline: 'Measured, not marketed',
  body:
    'Ranked findings and a demo on your docs first. When we build, we agree a baseline and re-measure at 30, 60, and 90 days.',
  href: '/results',
  linkLabel: 'How we measure results',
} as const

export const resultsPage = {
  hero: {
    eyebrow: 'Results',
    headline: proofMethodology.headline,
    body: proofMethodology.intro,
  },
} as const

/** Short copy for the /hire inquiry form only (homepage services live in `services`). */
export const hire = {
  headline: 'Book a chat',
  subline:
    'A 15-minute intro chat about your ERP, order and document volume, and repeat paperwork. We reply within one business day with sensible next steps, including Business Assessment when you want evidence before build.',
  introDetail:
    'Share only what you know today. Name, work email, company, and ERP are enough for us to prepare.',
}

export const hireQualifiers = {
  teamSize: {
    legend: 'Team size (optional)',
    name: 'teamSize',
    options: [
      { value: '40-99', label: '40 to 99 employees' },
      { value: '100-250', label: '100 to 250 employees' },
      { value: '250-400', label: '250 to 400 employees' },
      { value: '400-plus', label: '400+ employees' },
    ],
  },
  automationMaturity: {
    legend: 'Automation today (optional)',
    name: 'automationMaturity',
    options: [
      { value: 'mostly-manual', label: 'Mostly manual' },
      { value: 'some-tools', label: 'Some tools, not connected' },
      { value: 'integrated', label: 'Integrated systems' },
      { value: 'unsure', label: 'Not sure' },
    ],
  },
  topic: {
    label: 'Topic in one line (optional)',
    name: 'qualifierTopic',
    placeholder: 'e.g. quoting, inbox triage, scheduling',
  },
} as const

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

export const staffAssessmentPage = {
  hero: {
    headline: 'Ask the people doing the work',
    aside:
      'Deep dive where the work happens. Staff input to leadership findings.',
    imageSrc: '/assessment/hero.webp',
    imageAlt:
      'Hands and laptop on a busy desk between colleagues during a Business Assessment, small BOTNIST wordmark on the sweater of the colleague across the table, notes and mugs, white-brick office',
  },
  chips: ['Interview staff', 'Prioritized findings', 'Leadership readout', 'Demo on your docs'],
  problem: {
    headline: 'Start with one business problem, not an AI shopping list.',
    body:
      'Controllers and ops leaders sense lost hours at the order desk, in AP, and on dispatch packets. The CSRs and coordinators doing purchase order intake, invoice matching, and job paperwork usually know where it breaks. They rarely get asked.',
    points: [
      'Customer purchase orders retyped from email PDFs into Sage, Epicor, Acumatica, NetSuite, QuickBooks, ServiceTitan, or Global Shop Solutions.',
      'Order desk and CSR queues juggling ship-to changes, price holds, and missing SKUs before anything posts to the ERP.',
      'AP and invoice matching across vendor PDFs, email approvals, and the same fields typed twice into accounting.',
      'Dispatch and job paperwork: BOL and POD chasing, submittals, change orders, and field packets retyped between inbox and ERP.',
    ],
  },
  timeReclaimDiagram: {
    headline: 'The week is not short on hours. It is short on uninterrupted hours.',
    subcopy:
      'Repeat tasks fracture the day. Automation can absorb the rote blocks so people get longer runs for quotes, clients, and decisions.',
    legendRote: 'Rote, repetitive tasks',
    legendStrategic: 'Strategic, high-value work',
    columnToday: 'Today',
    columnAfter: 'After automation',
    hourRangeLabel: '9am to 5pm',
    productivityBlockLabel: 'Deep work block',
    railClockLabel: 'Operating 24/7',
    railHeading: 'Running outside the 9 to 5',
    railTasks: 'Inbox triage · status updates · data entry',
    railAgentsLabel: 'Agents on repeat work',
    railNote: 'Illustrative: agents handle repeat steps; people keep judgment calls.',
    longDescription:
      'Diagram comparing one workday before and after automation. Today shows a nine-to-five hour grid mixing rote tasks (rose blocks) and strategic work (green blocks). After automation shows upper hours freed (outlined) and a consolidated green block for uninterrupted strategic work. A side panel notes that inbox triage, status updates, and data entry can run around the clock via agents while people retain judgment calls.',
  },
  valueIntro: {
    eyebrow: businessAssessmentOfferName,
    headline: 'Clear priorities before a big automation build',
    body:
      'We talk to your team, synthesize what we hear into a leadership-ready findings report, and finish with a presentation plus one working demo on redacted paperwork. For mid-market ops leaders who want evidence, not guesswork.',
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
          'Repeat work summarized and prioritized for leadership. Grouped by task and role. No names in the report.',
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
    fieldNoteLink: {
      leadIn: 'Staff adoption matters before tools land in production.',
      href: '/field-notes/trust-before-you-automate-repeat-work',
      label: 'Trust before tools',
    },
  },
  pricing: {
    headline: 'Start with the assessment',
    range: publicPricingLabel,
    body:
      'We interview people doing the work, map high-volume workflows, and rank where automation saves hours and dollars. Bigger teams mean more interviews and a wider map.',
    steps: [
      'Short staff survey plus confidential role interviews.',
      'Ranked findings report grouped by task and role, with no names.',
      'Leadership readout with top opportunities, what to build first, and expected return before a bigger commitment.',
      'Working demo on your redacted paperwork during the readout.',
    ],
    buyerJourney: [
      'Short fit conversation on scope, timing, and whether assessment is the right first step.',
      'Paid assessment: survey, confidential role interviews, ranked findings report.',
      'Leadership readout with priorities, expected return, and one demo on redacted paperwork.',
      'Optional monthly build and support: we implement top priorities and stay alongside your team on emerging tools.',
    ],
    timeline:
      'Typical engagement runs about two weeks from kickoff to readout. Scope scales with headcount.',
    guarantee: GUARANTEE,
    reportNote:
      'The roadmap and report are yours to keep whether or not you hire us for build.',
    creditNote:
      'If you continue into monthly build and support, your assessment fee credits toward the first month. That retainer is where we extend what we built, train your team, and help you navigate new automation and AI capability without turning every update into a science project.',
  },
  sampleReportCta: {
    headline: 'See the shape of the findings report',
    body:
      'Illustrative sample only: ranked tasks, hours, and dollars with no names. Your report uses your interviews and your assumptions.',
    href: '/report/sample',
    label: 'View sample report',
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
      cta: { label: primaryCta.label, href: staffAssessmentBookHref },
    },
    {
      question: 'What does monthly build and support cover?',
      answer:
        'Continued implementation on priorities from your report, hands-on training as roles and software change, and practical guidance on emerging automation and AI so you are not guessing alone. It is not a second assessment and not unlimited net-new product scope without re-scoping.',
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
    headline: 'Book a chat about the Business Assessment',
    body:
      'Tell us scope and timing. You get staff input, a findings report, a leadership readout, and one demo on your paperwork.',
    priceHint: publicPricingLabel,
  },
  bookCta: {
    label: primaryCta.label,
    href: staffAssessmentBookHref,
  },
} satisfies StaffAssessmentPageContent

export const homeHero = {
  imageSrc: '/home/hero-overhead.webp',
  imageAlt:
    'Overhead view of three people around a low office table, one presenting a laptop chart while another takes notes.',
  subline: 'Order entry, invoices, and paperwork for manufacturers and distributors.',
  dek: 'Your ERP stays. The retyping goes. AI reads, code writes, your team approves.',
  primaryCta,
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
        'We automate industrial paperwork between your inbox and ERP: customer and vendor PDFs, dispatch and job documents, and AP intake on Sage, Epicor, Acumatica, NetSuite, QuickBooks, ServiceTitan, or Global Shop Solutions. Staff interviews and a ranked Business Assessment come first; custom build follows when the hours and dollars justify it.',
      imageSrc: '/assessment/trust-desk.webp',
      imageAlt:
        'Close-up of a desk with folders, a phone, and paperwork suggesting confidential operational work',
    },
    {
      question: 'How do engagements usually start?',
      answer:
        'Most leaders book a Business Assessment after a free intro chat. We talk to people doing the work, map workflows, and return a leadership readout with priorities and a demo on redacted paperwork. Custom build and ongoing support are separate if you want us to implement after you see the evidence.',
      cta: { label: primaryCta.label, href: primaryCta.href },
    },
    {
      question: 'Assessment only, or implementation too?',
      answer:
        'The assessment is standalone: survey, confidential role chats, findings report, readout, and one demo. Implementation is a different hire path once you have ranked opportunities and expected return.',
      cta: { label: businessAssessmentOfferName, href: '/assessment' },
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
        'Owners, COOs, controllers, and VP-level ops leads at roughly 40 to 400 employee manufacturers, distributors, logistics and freight shops, construction firms, and field-service teams with heavy order-desk, CSR, AP or invoice, dispatch, or ERP retyping work. If you already know exactly what to build, you may skip straight to hire. If you need evidence first, start with assessment.',
      cta: { label: primaryCta.label, href: staffAssessmentBookHref },
    },
    {
      question: 'What does monthly support cover after go-live?',
      answer:
        'We extend what we built, train your team as workflows change, and stay alongside you on emerging technology: what to adopt, what to skip, and how to run it in production. Your assessment fee credits to the first month if you continue.',
      cta: { label: 'How we measure', href: '/results' },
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
    title: 'BOTNIST | Business Assessment and order-entry automation',
    description: `US mid-market ops: rank repeat work, ${businessAssessmentOfferName} (${publicPricingLabel}). ${GUARANTEE}`,
    path: '/',
  },
  privacy: {
    title: 'Privacy | BOTNIST',
    description:
      'botnist.com privacy: hire and booking messages, sample workflow analytics, retention, and your contact rights at hello@botnist.com.',
    path: '/privacy',
  },
  terms: {
    title: 'Terms of Service | BOTNIST',
    description:
      'Terms for using botnist.com and the free BOTNIST Back-Office Audit tool: acceptable use, disclaimers, and how to contact BOTNIST.',
    path: '/terms',
  },
  backOfficeAudit: {
    title: 'Free back-office paperwork audit | BOTNIST',
    description:
      'Free BOTNIST Back-Office Audit for manufacturers and distributors: paste a URL, get a 0 to 100 score, evidence, and top workflows to automate first.',
    path: '/back-office-audit',
  },
  notFound: {
    title: 'Page Not Found | BOTNIST',
    description:
      'This URL is not on botnist.com. Return to order entry guides, the sample workflow, Business Assessment, or book a chat with BOTNIST.',
    path: '/404',
  },
  hire: {
    title: 'Book a chat | BOTNIST',
    description:
      'Free intro chat for mid-market ops: ERP stack, team size, and repeat paperwork. We reply with next steps, Business Assessment, or build after your report.',
    path: '/hire',
  },
  staffAssessment: {
    title: `${businessAssessmentOfferName} | BOTNIST`,
    description: `Confidential staff interviews, ranked findings, live demo. ${publicPricingLabel}. ${GUARANTEE}`,
    path: '/assessment',
    ogImage: '/assessment/hero.webp',
  },
  fieldNotes: {
    title: 'Field Notes | BOTNIST',
    description:
      'Field Notes from BOTNIST: practical write-ups on order desks, ERP workflows, and automation adoption for mid-market ops teams. Free to read.',
    path: '/field-notes',
  },
  results: {
    title: 'How we measure results | BOTNIST',
    description:
      'How BOTNIST proves value without fake logos: Look, Count, Rank, Prove, plus 30/60/90 day re-measure when we build after your Business Assessment report.',
    path: '/results',
  },
  sampleReport: {
    title: `Sample ${businessAssessmentOfferName} report | BOTNIST`,
    description:
      'Sample ranked findings report: repeat tasks in hours and dollars by role, no names. See what leadership receives after a Business Assessment.',
    path: '/report/sample',
    ogImage: '/assessment/mock-report.webp',
  },
  sampleOrderEntry: {
    title: 'Sample order entry workflow | BOTNIST',
    description:
      'Interactive sample: customer PO read, flagged for review, and approved before your ERP. For US distributors on Sage, Epicor, NetSuite, and similar.',
    path: '/sample-order-entry',
  },
  orderEntry: {
    title: 'Manual order entry into your ERP | BOTNIST',
    description:
      'Stop retyping customer PO PDFs into Sage, Epicor, or NetSuite. Human-reviewed order entry: read, check, approve. Your ERP stays the system of record.',
    path: '/order-entry',
  },
  orderEntryNetsuite: {
    title: 'NetSuite PO to sales order with human review | BOTNIST',
    description:
      'Turn customer PO PDFs into NetSuite sales orders without blind autopost. Map items, review fields, then post. See a sample workflow on BOTNIST.',
    path: '/order-entry/netsuite',
  },
  orderEntryEpicor: {
    title: 'Epicor order entry: fix the inbox bottleneck | BOTNIST',
    description:
      'Epicor order entry slows when PDF POs pile up in email. Triage, extract, review, then post to Epicor. See the workflow on BOTNIST.',
    path: '/order-entry/epicor',
  },
  orderEntryQuickbooks: {
    title: 'QuickBooks sales orders from customer PO PDFs | BOTNIST',
    description:
      'QuickBooks cannot read PO PDFs natively. Extract, review prices and SKUs, then create sales orders in Desktop or Online apps. Demo on BOTNIST.',
    path: '/order-entry/quickbooks',
  },
  orderEntryAcumatica: {
    title: 'Acumatica sales orders without full EDI | BOTNIST',
    description:
      'Manual customer POs still hit SO301000 when EDI is only for big retailers. See a review-first inbox to Acumatica flow without replacing your ERP.',
    path: '/order-entry/acumatica',
  },
  orderEntrySage: {
    title: 'Sage customer PO intake from PDF and email | BOTNIST',
    description:
      'Sage 100, Intacct, and X3 teams still retype customer POs from email and PDF. Learn a review-first intake path that keeps Sage as system of record.',
    path: '/order-entry/sage',
  },
  orderEntryServicetitan: {
    title: 'ServiceTitan and QuickBooks duplicate entry | BOTNIST',
    description:
      'ServiceTitan ops and QuickBooks accounting: cut duplicate entry and export cleanup with clear ownership, mapping, and review before post.',
    path: '/order-entry/servicetitan',
  },
  orderEntryEdiVsHumanReview: {
    title: 'EDI vs human-reviewed order entry | BOTNIST',
    description:
      'EDI fits big accounts; mid-market teams still get PDF and email POs. Compare EDI, manual CSR entry, and human-reviewed intake for the long tail.',
    path: '/order-entry/edi-vs-human-review',
  },
  orderEntryOcrNeedsHumanReview: {
    title: 'OCR for POs needs human review before ERP | BOTNIST',
    description:
      'PO scanning speeds intake until review fatigue hits. OCR failure modes and why a human gate before ERP post still protects revenue on customer POs.',
    path: '/order-entry/ocr-needs-human-review',
  },
  orderEntryHoursCalculator: {
    title: 'Order Entry Hours Calculator | BOTNIST',
    description:
      'Estimate weekly and monthly hours on manual customer PO entry. Illustrative calculator aligned with BOTNIST assessment math. Try the sample workflow next.',
    path: '/order-entry/hours-calculator',
  },
  manufacturing: {
    title: 'Manufacturing Order Entry from Customer PO PDFs | BOTNIST',
    description:
      'US manufacturers retype buyer PO PDFs into Epicor, Sage, and NetSuite. Order desk pain, ERP guides, and review-first intake before picks or jobs release.',
    path: '/manufacturing',
  },
  distribution: {
    title: 'Distribution Order Entry: PDF POs to Your ERP | BOTNIST',
    description:
      'Wholesale distributors intake email POs daily. ERP guides, food and parts verticals, hours calculator, and sample review workflow before ERP post.',
    path: '/distribution',
  },
  distributionFood: {
    title: 'Food Distributor Order Entry from PO PDFs | BOTNIST',
    description:
      'Food distributors juggle catch weight, lot codes, and dating on every PDF PO. Human-reviewed order entry into your ERP before refrigerated picks ship.',
    path: '/distribution/food',
  },
  distributionParts: {
    title: 'Parts Distributor Order Entry and Supersessions | BOTNIST',
    description:
      'Parts distributors match supersessions, cores, and branch stock on every PO. Review-first PDF intake into Sage, Epicor, or NetSuite before you post.',
    path: '/distribution/parts',
  },
  facts: {
    title: 'BOTNIST facts and quick answers | BOTNIST',
    description:
      'Quotable BOTNIST facts: supported ERPs, Business Assessment From $1,500, 10-hour guarantee, data handling, and how to book a chat for mid-market ops.',
    path: '/facts',
  },
} satisfies Record<string, RouteSeo>

export const backOfficeAuditPage = {
  eyebrow: 'Free tool',
  title: 'BOTNIST Back-Office Audit',
  intro:
    'Paste a company website URL in ChatGPT or use this page to learn what the audit checks. You get a deterministic 0 to 100 Back-Office Paperwork Score, the evidence behind each point, and the top three workflows worth a closer look. Read-only. No sign-in.',
  signals: {
    title: 'What it inspects on public pages',
    items: [
      'Order intake: downloadable order forms, email or fax PO instructions, RFQ forms.',
      'Documents: linked PDF catalogs, price lists, credit applications, vendor forms.',
      'Portals and EDI: customer or vendor portals, online ordering mentions.',
      'AP and payments: remit-to lines, invoice submission instructions.',
      'Hiring: public job posts for order entry, AP, billing, dispatch, or data entry roles.',
      'ERP hints: Sage, Epicor, NetSuite, Acumatica, QuickBooks, ServiceTitan, and similar names on the site.',
    ],
  },
  scoring: {
    title: 'How scoring works',
    body:
      'Points come from fixed rules, not from a language model. Every point ties to a line of evidence with the page URL. The score is a prioritization aid from public pages only. It is not a measurement of your internal operations.',
  },
  workflows: {
    title: 'Top workflows',
    items: [
      'Customer purchase order entry into your ERP.',
      'Vendor invoice intake and matching.',
      'Quote and RFQ intake and follow-up.',
    ],
  },
  faqs: {
    eyebrow: 'FAQ',
    title: 'Audit questions',
    intro: 'What the tool can and cannot see.',
    items: [
      {
        question: 'Does the audit sign in to our ERP?',
        answer:
          'No. The tool reads public website pages only, within a small fetch budget, and honors robots.txt. It never logs in to your systems.',
      },
      {
        question: 'What if our site blocks bots?',
        answer:
          'You still get a normal result labeled limited or partial read, with next steps. You can add industry, ERP, and volume hints in the tool.',
      },
      {
        question: 'Where do hours estimates come from?',
        answer:
          'Only when you supply weekly or daily item volume. Hours use items per week times minutes per item divided by 60, same math as the order entry hours calculator.',
        cta: { label: 'Hours calculator', href: '/order-entry/hours-calculator' },
      },
      {
        question: 'How is this different from a Business Assessment?',
        answer:
          'The audit reads public marketing pages. A Business Assessment interviews staff, ranks repeat work in dollars, and includes a leadership readout and demo on your redacted paperwork.',
        cta: { label: 'Business Assessment', href: '/assessment' },
      },
    ],
  },
} as const

export const orderEntryHoursCalculatorPage = {
  eyebrow: 'Order entry math',
  title: 'Estimate hours spent retyping customer POs into your ERP',
  intro:
    `Use your own order volume and minutes per PO. We multiply to weekly and monthly hours the same way we frame repeat work in the ${businessAssessmentOfferName}. Optional pay rate shows illustrative annual loaded labor only.`,
  disclaimer:
    'All figures on this page are illustrative. Your mix of order types, approvals, and peak weeks will differ. Use the output for prioritization and conversation, not as a bid or guarantee of savings.',
  faqs: {
    eyebrow: 'FAQ',
    title: 'Calculator questions',
    intro: 'How we count and what to do next.',
    items: [
      {
        question: 'Why assume five business days per week?',
        answer:
          'Most mid-market order desks plan around Monday through Friday cut-offs. If your ops week differs, enter orders per week instead of per day.',
      },
      {
        question: 'What should count in minutes per order?',
        answer:
          'Include inbox triage, document open, customer lookups, corrections, and ERP post time. Exclude unrelated phone work if you want a pure order entry baseline.',
      },
      {
        question: 'Where do dollars come from if I add hourly rate?',
        answer:
          'Orders per week times minutes each times loaded rate times fifty-two weeks, divided by sixty minutes. Same formula as the assessment dollar math section.',
        cta: { label: businessAssessmentOfferName, href: staffAssessmentBookHref },
      },
    ],
  } satisfies FaqBlock,
} as const

export const orderEntryPage = {
  eyebrow: 'Order entry automation',
  title: 'Manual order entry into your ERP without hiring another clerk',
  intro:
    'Mid-market distributors and manufacturers still intake most customer orders as email attachments, portal downloads, and one-off PDF layouts. The work lands on order desk staff who retype lines into Sage, Epicor, Acumatica, NetSuite, QuickBooks, or ServiceTitan. BOTNIST helps you automate the read-and-check steps while your team approves before anything posts.',
  problem: {
    headline: 'The inbox is the real bottleneck',
    body:
      'Your ERP is built for structured sales orders. Your customers send unstructured documents. Every buyer uses a different PDF template, spreadsheet habit, or subject-line convention. CSRs spend their day copying ship-to addresses, line quantities, unit prices, and notes from attachments into fields the ERP already owns.',
    bullets: [
      'Hundreds of PO formats from long-tail customers who will never join a full EDI program.',
      'Typos and wrong revisions caught late, after picks or production already started.',
      'Duplicate entry when the same facts live in email, a shared drive folder, and the ERP.',
      'Hiring another clerk scales cost linearly while format chaos stays the same.',
    ],
  },
  ediOcr: {
    headline: 'Why EDI and OCR alone disappoint mid-market teams',
    body:
      'EDI is the right answer when a retailer or OEM mandates it and both sides can fund mapping and testing. For everyone else, the PO still arrives as a PDF. OCR and scan-to-ERP tools can extract fields quickly, but forums and shop floors report the same failure mode: review fatigue. When every order still needs a human glance, savings disappear and mis-ships creep in if someone rushes the queue.',
    bullets: [
      'EDI: high setup cost per trading partner, brittle when customers change formats or order occasionally.',
      'OCR-only: fast first pass, weak accountability when ship-to, UOM, or price checks are skipped.',
      'Clipboard AI hacks: no audit trail, no confidence scores, and no handoff your CSRs trust at month end.',
    ],
  },
  approach: {
    headline: 'The BOTNIST approach: read, check, approve',
    body:
      'We do not replace your ERP or ask you to retrain buyers. We build a workflow layer between intake and post: AI reads the document, code maps fields to your sales order shape, and your team approves exceptions on a short queue. Matched lines flow fast. Uncertain lines get a second look with plain language flags, not a wall of raw OCR junk.',
    steps: [
      'Intake stays where it is today: shared mailbox, folder, or light portal export.',
      'Extraction produces structured lines with confidence hints and a side-by-side view.',
      'Approvers fix exceptions once; approved packets post to your ERP with an audit log.',
      'Monthly support keeps mappings current when customers send new PDF layouts.',
    ],
  },
  comparison: {
    headline: 'Email PDF vs EDI vs human-reviewed automation',
    columns: ['Email PDF (manual)', 'EDI', 'Human-reviewed automation'],
    rows: [
      {
        label: 'Best fit',
        values: [
          'Very low order volume or one-off formats',
          'Large retailers with mandated EDI programs',
          'Mid-market mix of PDF email orders and ERP discipline',
        ],
      },
      {
        label: 'Upfront cost',
        values: ['Labor only', 'High per-partner mapping and testing', 'Scoped build after assessment or sample walkthrough'],
      },
      {
        label: 'Format flexibility',
        values: ['Total (humans adapt)', 'Low (strict segments)', 'High (models plus rules per customer)'],
      },
      {
        label: 'Error control',
        values: ['Depends on CSR focus under load', 'Strong when maps are stable', 'Mandatory approval gate before ERP post'],
      },
      {
        label: 'Audit trail',
        values: ['Usually informal', 'Strong in mature programs', 'Logged reads, edits, and approver on each order'],
      },
    ],
  },
  ctas: {
    primary: { label: 'Try sample workflow', href: '/sample-order-entry' },
    secondary: { label: primaryCta.label, href: staffAssessmentBookHref },
    tertiary: primaryCta,
  },
  spokes: [
    {
      slug: 'netsuite',
      erp: 'NetSuite',
      title: 'PDF to NetSuite sales order',
      dek: 'Bill Capture trained AP teams to expect read-and-approve. Order-to-cash still needs the same gate before post.',
    },
    {
      slug: 'epicor',
      erp: 'Epicor',
      title: 'Inbox bottleneck before the ERP screen',
      dek: 'Kinetic and Prophet 21 run fine after the order exists. PDF POs wait in shared mailboxes first.',
    },
    {
      slug: 'quickbooks',
      erp: 'QuickBooks',
      title: 'Customer PO PDF to sales order',
      dek: 'Desktop and Online paths for distributors who cannot import sales orders from a PDF attachment.',
    },
    {
      slug: 'acumatica',
      erp: 'Acumatica',
      title: 'Non-EDI order entry',
      dek: 'Hybrid EDI for big retailers plus review-first automation for everyone who still emails POs.',
    },
    {
      slug: 'sage',
      erp: 'Sage',
      title: 'Manual PO entry from PDF',
      dek: 'Sage 100, Intacct, and X3 intake patterns without ripping out your ledger.',
    },
    {
      slug: 'servicetitan',
      erp: 'ServiceTitan',
      title: 'Ops and accounting seam',
      dek: 'Reduce duplicate entry between dispatch, ServiceTitan jobs, and QuickBooks closing.',
    },
  ],
  comparisons: [
    {
      slug: 'edi-vs-human-review',
      erp: 'EDI vs human review',
      title: 'When EDI is not realistic for every buyer',
      dek: 'Hybrid EDI for giants plus human-reviewed PDF intake for the long tail, without a VAN project per small customer.',
    },
    {
      slug: 'ocr-needs-human-review',
      erp: 'OCR and capture',
      title: 'Why scan-to-ERP still needs a human gate',
      dek: 'Failure modes, review fatigue, and lazy approval: what forums report after OCR go-lives, and how to design approve-before-post.',
    },
  ],
} as const

export const orderEntryFaqs: FaqBlock = {
  eyebrow: 'FAQ',
  title: 'Questions ops leaders ask about order entry automation',
  intro:
    'Plain answers on control, ERP safety, and where to start. For a visual walkthrough, open the sample workflow first.',
  items: [
    {
      question: 'Do we have to replace our ERP or change how customers order?',
      answer:
        'No. The goal is to stop retyping into the ERP you already run. Customer habits can stay on email PDFs while your team moves to approve-then-post inside your existing sales order screens.',
    },
    {
      question: 'How is this different from OCR or scan-to-ERP software?',
      answer:
        'Extraction is only step one. BOTNIST designs for a mandatory human approval queue, confidence flags on risky lines, and an audit log before post. That matches how CSRs actually catch wrong ship-to, UOM, and price mistakes.',
    },
    {
      question: 'What if we are not ready to buy software yet?',
      answer:
        `Start with the ${businessAssessmentOfferName}. We interview the people doing order entry, rank hours and dollars, and demo on redacted paperwork. You get evidence before a build commitment.`,
      cta: { label: primaryCta.label, href: staffAssessmentBookHref },
    },
    {
      question: 'Which ERPs do you work with?',
      answer:
        'We integrate with the systems mid-market teams already use: Sage, Epicor, Acumatica, NetSuite, QuickBooks, ServiceTitan, and similar. Scope depends on your edition, APIs, and how orders enter today.',
    },
    {
      question: 'Can we see the workflow before a sales call?',
      answer:
        'Yes. The sample order entry page is a mock queue that shows read, check, and approve in about a minute, then you can book a short chat.',
      cta: { label: 'Open sample workflow', href: '/sample-order-entry' },
    },
  ],
}

/** Hire form deep-link aliases (query param `interest`). */
export const hireInterestAliases: Record<string, string> = {
  'business-assessment': 'staff-assessment',
  'staff-assessment': 'staff-assessment',
}