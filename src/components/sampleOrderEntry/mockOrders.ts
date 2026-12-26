/** Illustrative purchase orders for the sample order desk only. */

export type DocumentLayout =
  | 'standard-manufacturer'
  | 'distributor-rush'
  | 'construction-multiline'
  | 'field-service'
  | 'fax-scan'

export type LineItem = {
  id: string
  line: number
  part: string
  description: string
  qty: number
  unit: string
  unitPrice: number
}

export type OrderFields = {
  poNumber: string
  poDate: string
  requestedShipDate: string
  paymentTerms: string
  customer: string
  billTo: string
  shipTo: string
  shipStreet: string
  shipCity: string
  shipState: string
  shipZip: string
  targetErp: string
  freight: number
  tax: number
  lineItems: LineItem[]
}

export type QueueMeta = {
  contactName: string
  contactInitials: string
  company: string
  headline: string
  fileName: string
  fileType: 'pdf' | 'jpg'
  pages: number
  receivedLabel: string
  fromEmail: string
  toInbox: string
}

export type SampleOrder = {
  id: string
  layout: DocumentLayout
  meta: QueueMeta
  fields: OrderFields
  /** SKU to contract unit price (USD) for price variance check */
  catalogUnitPrice: Record<string, number>
  /** SKUs that exist in the catalog */
  catalogSkus: string[]
  extractionSeconds: number
  isDuplicatePo: boolean
}

export const SAMPLE_OPERATOR = 'Alex R. (sample reviewer)'

export const SAMPLE_INBOX = 'orders@desk.colubris.example'

export function cloneFields(fields: OrderFields): OrderFields {
  return {
    ...fields,
    lineItems: fields.lineItems.map((row) => ({ ...row })),
  }
}

export function lineExtended(row: LineItem): number {
  return row.qty * row.unitPrice
}

export function orderSubtotal(fields: OrderFields): number {
  return fields.lineItems.reduce((sum, row) => sum + lineExtended(row), 0)
}

export function orderTotal(fields: OrderFields): number {
  return orderSubtotal(fields) + fields.freight + fields.tax
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount)
}

const ridgeline: SampleOrder = {
  id: 'rmf-88421',
  layout: 'standard-manufacturer',
  meta: {
    contactName: 'Mara Chen',
    contactInitials: 'MC',
    company: 'Ridgeline Fabrication',
    headline: 'PO RMF-88421, Bay 4 expansion',
    fileName: '4-ridgeline-fab.pdf',
    fileType: 'pdf',
    pages: 2,
    receivedLabel: '7:41 AM',
    fromEmail: 'mchen@ridgeline-fab.example',
    toInbox: SAMPLE_INBOX,
  },
  extractionSeconds: 5.8,
  isDuplicatePo: false,
  catalogSkus: ['RS-7224-5', 'SP-2448', 'WB-6830-W'],
  catalogUnitPrice: {
    'RS-7224-5': 449,
    'SP-2448': 615,
    'WB-6830-W': 865,
  },
  fields: {
    poNumber: 'RMF-88421',
    poDate: '11/04/2026',
    requestedShipDate: '11/23/2026',
    paymentTerms: 'Net 30',
    customer: 'Ridgeline Fabrication',
    billTo: 'Ridgeline Fabrication\n2906 Ashways Blvd\nMemphis, TN 38116',
    shipTo: 'Ridgeline Fabrication\n4120 Tchulahoma Rd\nMemphis, TN 38118',
    shipStreet: '4120 Tchulahoma Rd',
    shipCity: 'Memphis',
    shipState: 'TN',
    shipZip: '38118',
    targetErp: 'Colubris ERP',
    freight: 210,
    tax: 0,
    lineItems: [
      {
        id: 'l1',
        line: 1,
        part: 'RS-7224-5',
        description: 'Rivet shelving 72 x 24 x 84, 5 levels',
        qty: 10,
        unit: 'EA',
        unitPrice: 449,
      },
      {
        id: 'l2',
        line: 2,
        part: 'SP-2448',
        description: 'Stock picking cart 24 x 48 with step ladder',
        qty: 3,
        unit: 'EA',
        unitPrice: 615,
      },
      {
        id: 'l3',
        line: 3,
        part: 'WB-6830-W',
        description: 'Mobile workbench 60 x 30 on casters',
        qty: 2,
        unit: 'EA',
        unitPrice: 865,
      },
    ],
  },
}

const northstar: SampleOrder = {
  id: 'ns-99201',
  layout: 'distributor-rush',
  meta: {
    contactName: 'Paul Tessaro',
    contactInitials: 'PT',
    company: 'Northstar Supply Co',
    headline: 'PO NS-99201, benches for call 3',
    fileName: '7-tessaro-precision.pdf',
    fileType: 'pdf',
    pages: 1,
    receivedLabel: '7:58 AM',
    fromEmail: 'ptessaro@northstar-supply.example',
    toInbox: SAMPLE_INBOX,
  },
  extractionSeconds: 4.1,
  isDuplicatePo: false,
  catalogSkus: ['BNCH-48-SS', 'VISE-6IN'],
  catalogUnitPrice: {
    'BNCH-48-SS': 1240,
    'VISE-6IN': 189,
  },
  fields: {
    poNumber: 'NS-99201',
    poDate: '11/05/2026',
    requestedShipDate: '11/08/2026',
    paymentTerms: 'Net 15',
    customer: 'Tessaro Precision Tooling',
    billTo: 'Tessaro Precision Tooling\n801 Foundry Row\nCleveland, OH 44114',
    shipTo: 'Tessaro Precision Tooling\nJob site trailer, Gate C\n2200 E 9th St\nCleveland, OH 44115',
    shipStreet: '2200 E 9th St',
    shipCity: 'Cleveland',
    shipState: 'OH',
    shipZip: '44115',
    targetErp: 'Colubris ERP',
    freight: 95,
    tax: 0,
    lineItems: [
      {
        id: 'l1',
        line: 1,
        part: 'BNCH-48-SS',
        description: 'Stainless assembly bench 48 in',
        qty: 2,
        unit: 'EA',
        unitPrice: 1240,
      },
      {
        id: 'l2',
        line: 2,
        part: 'VISE-6IN',
        description: 'Bench vise 6 in jaw',
        qty: 4,
        unit: 'EA',
        unitPrice: 189,
      },
    ],
  },
}

const keystoneLines: LineItem[] = [
  { id: 'l1', line: 1, part: 'CMU-8-16', description: 'Concrete block 8x8x16', qty: 480, unit: 'EA', unitPrice: 1.85 },
  { id: 'l2', line: 2, part: 'REBAR-4-20', description: '#4 rebar 20 ft', qty: 120, unit: 'EA', unitPrice: 12.4 },
  { id: 'l3', line: 3, part: 'MORTAR-TYPE-S', description: 'Type S mortar 80 lb bag', qty: 96, unit: 'BG', unitPrice: 9.2 },
  { id: 'l4', line: 4, part: 'LATH-2.5', description: 'Diamond mesh lath 2.5 lb', qty: 40, unit: 'RL', unitPrice: 28.5 },
  { id: 'l5', line: 5, part: 'INSUL-R21', description: 'Fiberglass batt R-21 15 in', qty: 60, unit: 'BD', unitPrice: 54 },
  { id: 'l6', line: 6, part: 'DRYW-12', description: 'Gypsum board 1/2 in 4x12', qty: 88, unit: 'EA', unitPrice: 16.75 },
]

const keystone: SampleOrder = {
  id: 'kbp-3310',
  layout: 'construction-multiline',
  meta: {
    contactName: 'Frank Wasilewski',
    contactInitials: 'FW',
    company: 'Keystone Build Partners',
    headline: 'PO KBP-3310, Block 7 masonry package',
    fileName: '8-keystone-block7.pdf',
    fileType: 'pdf',
    pages: 3,
    receivedLabel: '8:03 AM',
    fromEmail: 'fwasilewski@keystone-build.example',
    toInbox: SAMPLE_INBOX,
  },
  extractionSeconds: 8.4,
  isDuplicatePo: false,
  catalogSkus: keystoneLines.map((r) => r.part),
  catalogUnitPrice: Object.fromEntries(keystoneLines.map((r) => [r.part, r.unitPrice])),
  fields: {
    poNumber: 'KBP-3310',
    poDate: '11/05/2026',
    requestedShipDate: '11/19/2026',
    paymentTerms: 'Net 30',
    customer: 'Keystone Build Partners',
    billTo: 'Keystone Build Partners\n441 Mason Way\nPittsburgh, PA 15222',
    shipTo: 'Keystone Build Partners\nBlock 7 laydown\n880 Riverfront Dr\nPittsburgh, PA 15212',
    shipStreet: '880 Riverfront Dr',
    shipCity: 'Pittsburgh',
    shipState: 'PA',
    shipZip: '15212',
    targetErp: 'Colubris ERP',
    freight: 420,
    tax: 0,
    lineItems: keystoneLines,
  },
}

const summit: SampleOrder = {
  id: 'sh-4410',
  layout: 'field-service',
  meta: {
    contactName: 'Ray Dominguez',
    contactInitials: 'RD',
    company: 'Summit HVAC Service',
    headline: 'PO SH-4410, Trane compressor kit',
    fileName: '9-summit-hvac.pdf',
    fileType: 'pdf',
    pages: 1,
    receivedLabel: '8:11 AM',
    fromEmail: 'rdominguez@summit-hvac.example',
    toInbox: SAMPLE_INBOX,
  },
  extractionSeconds: 3.6,
  isDuplicatePo: false,
  catalogSkus: ['CMP-KIT-240', 'REFR-R410A-25', 'VALVE-SCHRADER'],
  catalogUnitPrice: {
    'CMP-KIT-240': 685,
    'REFR-R410A-25': 148,
    'VALVE-SCHRADER': 6.5,
  },
  fields: {
    poNumber: 'SH-4410',
    poDate: '11/05/2026',
    requestedShipDate: '11/07/2026',
    paymentTerms: 'Due on receipt',
    customer: 'Summit HVAC Service',
    billTo: 'Summit HVAC Service\n1220 Coolant Ave\nPhoenix, AZ 85034',
    shipTo: 'Summit HVAC Service\nVan 14, Tech Miguel R.\n1220 Coolant Ave\nPhoenix, AZ 85034',
    shipStreet: '1220 Coolant Ave',
    shipCity: 'Phoenix',
    shipState: 'AZ',
    shipZip: '85034',
    targetErp: 'Colubris ERP',
    freight: 0,
    tax: 0,
    lineItems: [
      {
        id: 'l1',
        line: 1,
        part: 'CMP-KIT-240',
        description: 'Compressor rebuild kit 240V',
        qty: 1,
        unit: 'KIT',
        unitPrice: 685,
      },
      {
        id: 'l2',
        line: 2,
        part: 'REFR-R410A-25',
        description: 'R-410A refrigerant 25 lb',
        qty: 2,
        unit: 'CYL',
        unitPrice: 148,
      },
      {
        id: 'l3',
        line: 3,
        part: 'VALVE-SCHRADER',
        description: 'Schrader core assortment',
        qty: 10,
        unit: 'EA',
        unitPrice: 6.5,
      },
    ],
  },
}

/** Scanned fax: line 1 unit price does not match catalog until corrected. */
const bullock: SampleOrder = {
  id: 'bgw-7282',
  layout: 'fax-scan',
  meta: {
    contactName: 'Dana Bullock',
    contactInitials: 'DB',
    company: 'Bullock Gear Works',
    headline: 'PO 7282, signed copy scan',
    fileName: '8-hallbrook-gear.jpg',
    fileType: 'jpg',
    pages: 1,
    receivedLabel: '8:16 AM',
    fromEmail: 'dbullock@bullock-gear.example',
    toInbox: SAMPLE_INBOX,
  },
  extractionSeconds: 7.2,
  isDuplicatePo: false,
  catalogSkus: ['BRK-2201', 'SHFT-4140-12'],
  catalogUnitPrice: {
    'BRK-2201': 42,
    'SHFT-4140-12': 118,
  },
  fields: {
    poNumber: '7282',
    poDate: '11/04/2026',
    requestedShipDate: '11/15/2026',
    paymentTerms: 'Net 30',
    customer: 'Bullock Gear Works',
    billTo: 'Bullock Gear Works\nPO Box 881\nToledo, OH 43604',
    shipTo: 'Bullock Gear Works\nPlant receiving dock 2\n1900 Bearing Rd\nToledo, OH 43612',
    shipStreet: '1900 Bearing Rd',
    shipCity: 'Toledo',
    shipState: 'OH',
    shipZip: '43612',
    targetErp: 'Colubris ERP',
    freight: 65,
    tax: 0,
    lineItems: [
      {
        id: 'l1',
        line: 1,
        part: 'BRK-2201',
        description: 'Tapered roller bearing kit',
        qty: 24,
        unit: 'EA',
        unitPrice: 52,
      },
      {
        id: 'l2',
        line: 2,
        part: 'SHFT-4140-12',
        description: 'Keyed shaft 4140 1.25 in x 12 in',
        qty: 6,
        unit: 'EA',
        unitPrice: 118,
      },
    ],
  },
}

export const sampleOrders: SampleOrder[] = [ridgeline, northstar, keystone, summit, bullock]

export function getSampleOrder(id: string): SampleOrder | undefined {
  return sampleOrders.find((o) => o.id === id)
}

export const sampleTiming = {
  beforeLabel: 'Sample before (manual retype)',
  beforeValue: '~18 minutes per PO',
  afterLabel: 'Sample after (read, check, approve)',
  afterValue: '~3 minutes per PO',
} as const

export type DestinationKey = 'erp' | 'crm' | 'folder' | 'log' | 'email'

export const destinationSteps: {
  key: DestinationKey
  step: string
  label: string
  durationMs: number
}[] = [
  { key: 'erp', step: '04', label: 'Colubris ERP', durationMs: 7 },
  { key: 'crm', step: '05', label: 'CRM', durationMs: 1 },
  { key: 'folder', step: '06', label: 'Customer folder', durationMs: 4 },
  { key: 'log', step: '07', label: 'Order log', durationMs: 25 },
  { key: 'email', step: '08', label: 'Confirmation email', durationMs: 4 },
]