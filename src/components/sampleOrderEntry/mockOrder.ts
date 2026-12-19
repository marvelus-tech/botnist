/** Illustrative purchase order data for the sample workflow only. */

export type LineItem = {
  id: string
  part: string
  qty: number
  price: string
}

export type OrderFields = {
  poNumber: string
  poDate: string
  customer: string
  billTo: string
  shipTo: string
  lineItems: LineItem[]
}

export const initialMockOrder: OrderFields = {
  poNumber: 'PO-10482',
  poDate: 'Nov 14, 2025',
  customer: 'Sample Customer A',
  billTo: 'Sample Customer A\n1200 Harbor Lane\nColumbus, OH 43215',
  shipTo: 'Sample Customer A, Receiving\n4800 Industrial Pkwy\nColumbus, OH 43228',
  lineItems: [
    { id: '1', part: 'BRG-2204', qty: 24, price: '$18.40' },
    { id: '2', part: 'GSK-8810', qty: 6, price: '$42.00' },
    { id: '3', part: 'FLT-3301', qty: 12, price: '$9.75' },
  ],
}

/** Field id flagged in step 2 for human review (ship-to suite typo in source doc). */
export const flaggedFieldId = 'shipTo' as const

export const sampleTiming = {
  beforeLabel: 'Sample before (manual retype)',
  beforeValue: '~18 minutes per PO',
  afterLabel: 'Sample after (read, check, approve)',
  afterValue: '~3 minutes per PO',
} as const

/** Autoplay dwell per step (ms); null = manual only (review / terminal). */
export const stepAutoplayMs: Record<1 | 2 | 3 | 4, number | null> = {
  1: 6500,
  2: 7500,
  3: null,
  4: null,
}