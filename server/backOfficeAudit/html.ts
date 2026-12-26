import { JOB_TITLE_SIGNALS } from './constants.js'

export function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function extractLinks(html: string, base: URL): { href: string; text: string }[] {
  const links: { href: string; text: string }[] = []
  const re = /<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    const hrefRaw = m[1].trim()
    const text = stripHtml(m[2]).slice(0, 120)
    try {
      const resolved = new URL(hrefRaw, base)
      if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') continue
      links.push({ href: resolved.toString(), text })
    } catch {
      continue
    }
  }
  return links
}

export function extractJsonLdTypes(html: string): string[] {
  const types = new Set<string>()
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    try {
      const data = JSON.parse(m[1]) as unknown
      collectSchemaTypes(data, types)
    } catch {
      continue
    }
  }
  return [...types]
}

function collectSchemaTypes(node: unknown, types: Set<string>): void {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) {
    for (const item of node) collectSchemaTypes(item, types)
    return
  }
  const rec = node as Record<string, unknown>
  if (typeof rec['@type'] === 'string') types.add(rec['@type'])
  if (Array.isArray(rec['@type'])) {
    for (const t of rec['@type']) {
      if (typeof t === 'string') types.add(t)
    }
  }
  for (const value of Object.values(rec)) {
    collectSchemaTypes(value, types)
  }
}

export function pageSignalsFromText(text: string, pageUrl: string): string[] {
  const lower = text.toLowerCase()
  const hits: string[] = []
  const jobRe = new RegExp(JOB_TITLE_SIGNALS.join('|'), 'i')
  const checks: [string, RegExp][] = [
    ['order_intake', /\b(order form|email your po|fax orders|orders@|minimum order)\b/],
    ['quote_rfq', /\b(request a quote|rfq|send drawings|upload plans)\b/],
    ['documents', /\.pdf\b|price list|catalog|credit application|w-9|vendor form/],
    ['portals', /\b(customer portal|vendor portal|dealer login|edi|online ordering)\b/],
    ['ap_payments', /\b(remit to|accounts payable|invoice submission|vendor setup)\b/],
    ['logistics_docs', /\b(bill of lading|proof of delivery|\bbod\b|\bpod\b|delivery scheduling)\b/],
    ['construction_docs', /\b(submittal|change order|bid invitation|lien waiver)\b/],
    ['hiring', jobRe],
  ]
  for (const [key, re] of checks) {
    if (re.test(lower)) hits.push(`${key}:${pageUrl}`)
  }
  return hits
}

export function extractJobTitles(text: string): string[] {
  const lower = text.toLowerCase()
  return JOB_TITLE_SIGNALS.filter((title) => lower.includes(title))
}

export function countPdfLinks(links: { href: string; text: string }[]): { count: number; samples: string[] } {
  const pdfs = links.filter((l) => /\.pdf(\?|#|$)/i.test(l.href))
  const samples = pdfs.slice(0, 5).map((l) => {
    const name = l.href.split('/').pop() ?? l.href
    return name.slice(0, 80)
  })
  return { count: pdfs.length, samples }
}