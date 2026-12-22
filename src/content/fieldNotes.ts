import type { RouteSeo } from '../config/site'

export type ArticleBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'callout'; text: string }
  | { type: 'pullquote'; text: string }

export type FieldNoteArticle = {
  slug: string
  title: string
  dek: string
  publishedAt: string
  dateModified?: string
  readingTimeMinutes: number
  seo: RouteSeo
  body: ArticleBlock[]
  attribution?: { label: string; href: string }
}

export const fieldNotesHub = {
  label: 'Field Notes',
  headline: 'Notes from the workbench',
  subline:
    'Practical write-ups on order desks, ERP workflows, and automation adoption. Free to read. No pitch deck required.',
  bodyIntro:
    'We publish Field Notes for ops leaders who need plain language, not hype. Articles link to the order entry hub, the interactive sample workflow, and the Business Assessment when you want evidence on your ERP stack. Start with trust and adoption, or agent eval discipline, then follow the guides that match your intake pain.',
} as const

const agentEvalsArticleBody: ArticleBlock[] = [
  {
    type: 'paragraph',
    text: 'You know the moment. The demo lands. People laugh at the right beat. Someone says "ship it." Then a quieter voice (sometimes your own) asks: cool, but does it actually work when real humans show up tired, cranky, and halfway through a Tuesday?',
  },
  {
    type: 'paragraph',
    text: 'That question is not cynicism. It is the gap between a demo and a product. The bridge is an eval program: a boringly clear way to check whether your agent does what you claim, release after release.',
  },
  { type: 'heading', level: 2, text: 'What an eval is (no lab coat required)' },
  {
    type: 'paragraph',
    text: 'An eval is a measurable test of whether something works as intended. You give the agent a scenario, let it run like production, compare the result to what you expected, and score it so the number (or pass/fail) can live in a spreadsheet instead of a Slack vibe check.',
  },
  {
    type: 'list',
    items: [
      'Scenario: a situation the agent will face.',
      'Run: the agent responds the way it would for a real user.',
      'Compare: you check against plain-language expected behavior.',
      'Score: you get a result you can track over time.',
    ],
  },
  { type: 'heading', level: 2, text: 'Why one score lies to you' },
  {
    type: 'paragraph',
    text: 'Healthy evals look at three layers. An agent can nail one and still fail the others.',
  },
  {
    type: 'list',
    items: [
      'Functional: did it finish the task?',
      'Behavioral: did it stay inside its boundaries without making things up?',
      'Experiential: did the person feel helped?',
    ],
  },
  {
    type: 'callout',
    text: 'You can book the appointment and still leave the caller furious. Measure all three layers every time.',
  },
  { type: 'heading', level: 2, text: 'Define success before you prototype' },
  {
    type: 'paragraph',
    text: 'Without a definition of "working," the loop is build, demo, hope. With one, it is define success, prototype, measure. Same team, different anxiety level.',
  },
  {
    type: 'paragraph',
    text: 'Pick one core journey first. Not the whole company. One path a user actually walks. Then write 10 to 20 test cases. Spread them across more than the happy path:',
  },
  {
    type: 'list',
    items: [
      'Happy path: the journey goes as planned.',
      'Hostile caller: frustrated, rude, or pushing back.',
      'Accent and phrasing: different ways of speaking.',
      'Out of scope: asks for something the agent should refuse.',
      'Mid-call correction: changes details partway through.',
    ],
  },
  { type: 'heading', level: 2, text: 'Write pass/fail so a teammate can judge' },
  {
    type: 'paragraph',
    text: 'For each case, write expected behavior in plain language. Could a non-technical teammate read it and say pass or fail without opening the codebase?',
  },
  {
    type: 'paragraph',
    text: 'Example shape: caller wants Tuesday morning; agent offers Tuesday morning slots, confirms the choice, reads back details. Out of scope: agent says it cannot help, does not guess, offers a human. Mid-correction: agent switches to the new date and confirms clearly.',
  },
  { type: 'heading', level: 2, text: 'Score every run on three things' },
  {
    type: 'list',
    items: [
      'Completion (functional): did it finish the task?',
      'Rule-breaking (behavioral): did it wander or hallucinate?',
      'Human judgment (experiential): would this feel helpful?',
    ],
  },
  {
    type: 'paragraph',
    text: 'One score per layer, every run. A single green checkmark hides too much.',
  },
  { type: 'heading', level: 2, text: 'Golden sets, judges, and live transcripts' },
  {
    type: 'paragraph',
    text: 'A golden test set is the fixed benchmark: the same scenarios every version, so a score change means the agent changed, not the test. When you need scale, a separate model can rate runs against your rubric (LLM-as-judge). You still audit the judge. A biased rubric automates your blind spot.',
  },
  {
    type: 'paragraph',
    text: 'For live agents, instrument from day one: each turn, tool calls, latency, thumbs up or down. Compare live data with the golden set. You cannot add logging to calls already made.',
  },
  { type: 'heading', level: 2, text: 'Make scores do real work' },
  {
    type: 'list',
    items: [
      'Trend: track scores version to version.',
      'Gate: releases ship only when scores hold.',
      'Sample: review real conversations, not only scripted tests.',
      'Tag: label failures (retrieval, tone, flow design) so ownership is obvious.',
    ],
  },
  { type: 'heading', level: 2, text: 'Three ways eval programs fool themselves' },
  {
    type: 'list',
    items: [
      'Stale golden set: product moved, tests did not. Refresh monthly or when the product shifts.',
      'Optimizing for the score, not the user: prompts chase the rubric while humans suffer. Re-check the rubric against real people.',
      'No baseline: without a v1 score you cannot prove v2 is better. Capture a starting score before you change anything.',
    ],
  },
  { type: 'heading', level: 2, text: 'The loop (rinse, release, repeat)' },
  {
    type: 'list',
    items: [
      'Define success and cases.',
      'Run every case.',
      'Score all three layers.',
      'Trend, gate, sample, categorize failures.',
      'Fix, then go again.',
    ],
  },
  {
    type: 'pullquote',
    text: 'The shift is from "we built an AI agent" to "here is how we know it works, and here is how each release gets better." That is the difference between a demo and a product.',
  },
  {
    type: 'paragraph',
    text: 'At BOTNIST we run this discipline on custom builds after assessment: define what working means for the people on the ground, make it visible, and iterate without theatrics. If you are comparing vendors, ask them how they score releases, not just what model they use.',
  },
  {
    type: 'paragraph',
    text: 'Want a deeper read on paperwork and automation first? Start with our Business Assessment. Ready to talk build? Book a chat on the hire page.',
  },
]

const opsTrustAutomationArticleBody: ArticleBlock[] = [
  {
    type: 'paragraph',
    text: 'You already know which tasks eat the week. Order desk staff retype purchase orders. Coordinators rebuild quotes from email threads. Someone chases paperwork that should have arrived Tuesday. The ROI math is tempting: automate the repeat steps and buy back hours.',
  },
  {
    type: 'paragraph',
    text: 'Then the break room conversation starts. "Are they recording my screen?" "Will this be how they cut headcount?" "Who sees what I said in the interview?" Ops leaders who skip those questions do not fail on technology. They fail on trust, and the project stalls before anyone opens the ERP.',
  },
  { type: 'heading', level: 2, text: 'Why trust shows up before tools' },
  {
    type: 'paragraph',
    text: 'Repeat work automation touches identity. People know which tasks they own. They also know which tasks prove they are competent when volume spikes. When leadership says "we are exploring AI," staff hear "someone is measuring me." That is rational, not resistant.',
  },
  {
    type: 'paragraph',
    text: 'Your job in month one is not to win a debate about large language models. It is to show that you are measuring work, not policing people. The BOTNIST Business Assessment is built around that distinction: confidential interviews, tasks grouped by role, no names in the leadership report.',
  },
  { type: 'heading', level: 2, text: 'Confidentiality that staff can explain to each other' },
  {
    type: 'paragraph',
    text: 'A survey with a vague privacy footnote does not calm anyone. Before interviews, give plain language your managers can repeat:',
  },
  {
    type: 'list',
    items: [
      'We interview about tasks and time, not performance reviews.',
      'Quotes stay out of the report. Leadership sees patterns by role, not "what Jane said."',
      'Participation is voluntary. Skipping does not land on a list.',
      'Findings you can keep even if you never hire the vendor for build work.',
    ],
  },
  {
    type: 'callout',
    text: 'If HR and IT cannot say the same four bullets, pause the rollout until they can. Mixed messages destroy adoption faster than a bad integration.',
  },
  {
    type: 'paragraph',
    text: 'In practice, the highest-value interviews are with the people who retype customer POs into ERP, reconcile spreadsheets, or run the same status email forty times a week. They know where the PDF layouts break. They also know which shortcuts are unofficial but keep customers from yelling. You want that detail without turning anyone into a poster child for waste.',
  },
  { type: 'heading', level: 2, text: 'Adoption: invite skeptics into the design' },
  {
    type: 'paragraph',
    text: 'Top-down "new tool Monday" launches create experts who were not in the room. A better pattern for order entry and admin automation:',
  },
  {
    type: 'list',
    items: [
      'Share ranked findings at readout with hours and dollars, not blame.',
      'Pick one workflow with a willing CSR or coordinator as co-designer.',
      'Demo on redacted paperwork they recognize (layout, not customer name).',
      'Name an internal champion who can say "I asked for this flag" in the break room.',
    ],
  },
  {
    type: 'paragraph',
    text: 'Human-reviewed automation is easier to sell than autopost fantasy. "AI reads, your team approves, then code writes to the ERP" matches how good order desks already think; our distribution guide walks that pattern for repeat PO intake into ERP. They do not want zero touch. They want fewer keystrokes before the pick ticket is right.',
  },
  { type: 'heading', level: 2, text: 'Tie trust to the assessment methodology' },
  {
    type: 'paragraph',
    text: 'A credible assessment has three visible parts leadership can point to when staff ask hard questions.',
  },
  {
    type: 'list',
    items: [
      'Short survey for breadth (optional anonymous channel).',
      'Confidential interviews for depth on repeat tasks.',
      'Ranked report with annual cost framing and grouped roles, then a readout demo on sanitized docs.',
    ],
  },
  {
    type: 'paragraph',
    text: 'The sample report on botnist.com shows the shape: fictional numbers, realistic tasks like retyping purchase orders, disclaimer up front. Use it internally to set expectations before you promise "AI will fix everything."',
  },
  {
    type: 'paragraph',
    text: 'If interviews surface fear about monitoring, address it in the readout. Example policy language: approval queues log which user released an order, not keystroke video. Exceptions route to the same CSR who knows the account. That is operations control, not surveillance.',
  },
  { type: 'heading', level: 2, text: 'What to say when someone asks about job loss' },
  {
    type: 'paragraph',
    text: 'Do not promise nobody will ever be reassigned. Do explain the trade you are actually making: fewer retype hours during peak season, same service levels, fewer emergency Saturdays. Tie automation to backlog and error rate, not headcount targets, until leadership has honest capacity numbers from the assessment.',
  },
  {
    type: 'pullquote',
    text: 'Staff support projects that make their Tuesday survivable. They resist projects that feel like a trap.',
  },
  {
    type: 'paragraph',
    text: 'For distributors automating PO PDF to ERP, the win story is concrete: ship-to typos caught before pick, price flags before invoice dispute, audit trail when the customer swears they emailed a change. Lead with fewer credits and callbacks, not "the robot does your job."',
  },
  { type: 'heading', level: 2, text: 'Checklist before you announce a pilot' },
  {
    type: 'list',
    items: [
      'Managers briefed with the same confidentiality script.',
      'Union or works council looped in if required in your jurisdiction.',
      'Pilot users named volunteers, not volunteers-by-org-chart.',
      'Success metrics shared: error rate, queue time, not "tickets closed per hour per person."',
      'Escalation path when the tool is wrong (send back, do not force approve).',
    ],
  },
  {
    type: 'paragraph',
    text: 'Skip the checklist and you will still get a technical win in a sandbox. You will not get production adoption when the real POs arrive on a Friday afternoon.',
  },
  { type: 'heading', level: 2, text: 'Where to start if you are the ops leader' },
  {
    type: 'paragraph',
    text: 'Book the assessment when you need evidence before budget, not when you already bought software. Walk the sample order entry workflow with one skeptic from the order desk. Ask them what would make them trust the approve button. Their answer is your requirements doc.',
  },
  {
    type: 'paragraph',
    text: 'BOTNIST Field Notes also covers technical eval discipline for agent builds. This piece is the people half: trust, confidentiality, and adoption when you automate repeat work. Both halves matter before anything touches your live ERP.',
  },
]

export const fieldNoteArticles: FieldNoteArticle[] = [
  {
    slug: 'trust-before-you-automate-repeat-work',
    title: 'Trust before tools: staff adoption when you automate repeat work',
    dek: 'Ops leaders: confidentiality in assessments, plain language for the break room, and human-reviewed automation people will actually use.',
    publishedAt: '2026-12-18',
    dateModified: '2026-12-21',
    readingTimeMinutes: 7,
    seo: {
      title: 'Staff trust for repeat-work automation | BOTNIST',
      description:
        'Ops tone guide: confidential staff interviews, no names in reports, human-reviewed PO automation, and adoption steps before ERP projects stall on trust.',
      path: '/field-notes/trust-before-you-automate-repeat-work',
    },
    body: opsTrustAutomationArticleBody,
  },
  {
    slug: 'how-to-know-your-agent-works',
    title: "How to know your AI agent works (and isn't just a good demo)",
    dek: 'A plain-language tour of agent evals: three layers of truth, messy test cases, golden sets, and why demos are not products.',
    publishedAt: '2026-12-06',
    readingTimeMinutes: 8,
    seo: {
      title: 'How to know your AI agent works | Field Notes | BOTNIST',
      description:
        'Agent evals in plain language: functional, behavioral, and experiential scores, golden test sets, release gates, and how to turn a demo into a product.',
      path: '/field-notes/how-to-know-your-agent-works',
    },
    body: agentEvalsArticleBody,
  },
]

export function getFieldNoteBySlug(slug: string): FieldNoteArticle | undefined {
  return fieldNoteArticles.find((a) => a.slug === slug)
}