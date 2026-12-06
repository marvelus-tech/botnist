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
  readingTimeMinutes: number
  seo: RouteSeo
  body: ArticleBlock[]
  attribution?: { label: string; href: string }
}

export const fieldNotesHub = {
  label: 'Field Notes',
  headline: 'Notes from the workbench',
  subline:
    'Practical write-ups on agents, evals, and automation. Free to read. No pitch deck required.',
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
    text: 'At BOTNIST we run this discipline on agent-native builds and staff assessments: define what working means for the people on the ground, make it visible, and iterate without theatrics. If you are comparing vendors, ask them how they score releases, not just what model they use.',
  },
  {
    type: 'paragraph',
    text: 'Want a deeper read on paperwork and automation first? See our staff assessment. Ready to talk build? The hire form is open. Or tell us below if you want help standing up the eval loop itself.',
  },
]

export const fieldNoteArticles: FieldNoteArticle[] = [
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
    attribution: {
      label: 'Inspired by the MarvelUs eval deck',
      href: 'https://marvelus-tech.github.io/agent-evals-deck/',
    },
  },
]

export function getFieldNoteBySlug(slug: string): FieldNoteArticle | undefined {
  return fieldNoteArticles.find((a) => a.slug === slug)
}