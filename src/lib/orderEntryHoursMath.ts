export type OrderVolumePeriod = 'day' | 'week'

export type HoursCalculatorInput = {
  volume: number
  volumePeriod: OrderVolumePeriod
  minutesPerOrder: number
  headcount: number | null
  hourlyRate: number | null
}

export type HoursCalculatorResult = {
  ordersPerWeek: number
  minutesPerWeek: number
  hoursPerWeek: number
  hoursPerMonth: number
  annualHours: number
  hoursPerFteWeek: number | null
  illustrativeAnnualDollars: number | null
}

const WEEKS_PER_MONTH = 4.33
const WEEKS_PER_YEAR = 52

export function ordersPerWeekFromInput(volume: number, period: OrderVolumePeriod): number {
  if (!Number.isFinite(volume) || volume < 0) return 0
  return period === 'day' ? volume * 5 : volume
}

export function computeOrderEntryHours(input: HoursCalculatorInput): HoursCalculatorResult {
  const ordersPerWeek = ordersPerWeekFromInput(input.volume, input.volumePeriod)
  const minutes =
    Number.isFinite(input.minutesPerOrder) && input.minutesPerOrder > 0 ? input.minutesPerOrder : 0
  const minutesPerWeek = ordersPerWeek * minutes
  const hoursPerWeek = minutesPerWeek / 60
  const hoursPerMonth = hoursPerWeek * WEEKS_PER_MONTH
  const annualHours = hoursPerWeek * WEEKS_PER_YEAR

  const headcount =
    input.headcount != null && Number.isFinite(input.headcount) && input.headcount > 0
      ? input.headcount
      : null
  const hoursPerFteWeek = headcount != null ? hoursPerWeek / headcount : null

  const rate =
    input.hourlyRate != null && Number.isFinite(input.hourlyRate) && input.hourlyRate > 0
      ? input.hourlyRate
      : null
  const illustrativeAnnualDollars =
    rate != null ? ordersPerWeek * minutes * rate * (WEEKS_PER_YEAR / 60) : null

  return {
    ordersPerWeek,
    minutesPerWeek,
    hoursPerWeek,
    hoursPerMonth,
    annualHours,
    hoursPerFteWeek,
    illustrativeAnnualDollars,
  }
}

export function formatHours(value: number): string {
  if (!Number.isFinite(value)) return '0'
  if (value < 10) return value.toFixed(1)
  return Math.round(value).toLocaleString('en-US')
}

export function formatDollars(value: number): string {
  if (!Number.isFinite(value)) return '$0'
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}