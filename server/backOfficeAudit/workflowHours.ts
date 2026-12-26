import { ASSESSMENT_LINK_LINE, DEFAULT_MINUTES_PER_WORKFLOW, WORKFLOW_LIBRARY } from './constants.js'
import { resolveWorkflowId } from './workflowIds.js'

const WEEKS_PER_MONTH = 4.33

export function estimateWorkflowHoursPayload(args: {
  workflow: string
  items_per_week?: number
  items_per_day?: number
  minutes_per_item?: number
  people?: number
}) {
  const workflowId = resolveWorkflowId(args.workflow)
  if (!workflowId) {
    return {
      error: 'Unknown workflow. Try customer_po_entry, vendor_invoice, quote_rfq, dispatch_bol, construction_submittals, or credit_application.',
      calculatorUrl: 'https://botnist.com/order-entry/hours-calculator',
    }
  }

  const itemsPerWeek =
    args.items_per_week != null && args.items_per_week > 0
      ? args.items_per_week
      : args.items_per_day != null && args.items_per_day > 0
        ? args.items_per_day * 5
        : null

  if (itemsPerWeek == null) {
    return {
      workflow: WORKFLOW_LIBRARY[workflowId].title,
      message: 'Share weekly or daily item volume to estimate hours.',
      formula: 'items per week × minutes per item ÷ 60 = hours per week',
      calculatorUrl: 'https://botnist.com/order-entry/hours-calculator',
    }
  }

  const defaultMinutes = DEFAULT_MINUTES_PER_WORKFLOW[workflowId]
  const minutes =
    args.minutes_per_item != null && args.minutes_per_item > 0 ? args.minutes_per_item : defaultMinutes

  const minutesPerWeek = itemsPerWeek * minutes
  const hoursPerWeek = minutesPerWeek / 60
  const hoursPerMonth = hoursPerWeek * WEEKS_PER_MONTH
  const hoursPerPersonWeek =
    args.people != null && args.people > 0 ? hoursPerWeek / args.people : null

  return {
    workflow: WORKFLOW_LIBRARY[workflowId].title,
    illustrative: true,
    notAQuote: true,
    assumptions: {
      itemsPerWeek,
      minutesPerItem: minutes,
      defaultMinutesUsed: args.minutes_per_item == null,
      operationsWeekDays: args.items_per_day != null && args.items_per_week == null ? 5 : undefined,
      people: args.people ?? undefined,
    },
    formula: 'items per week × minutes per item ÷ 60 = hours per week',
    hoursPerWeek: round1(hoursPerWeek),
    hoursPerMonth: round1(hoursPerMonth),
    hoursPerPersonWeek: hoursPerPersonWeek != null ? round1(hoursPerPersonWeek) : undefined,
    learnMore: `https://botnist.com${WORKFLOW_LIBRARY[workflowId].botnistPath}`,
    assessmentLink: ASSESSMENT_LINK_LINE,
  }
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}