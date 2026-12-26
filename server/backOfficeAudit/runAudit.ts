import {
  AUDIT_BUDGET_MS,
  CACHE_TTL_MS,
  ERP_NAMES,
  ICP_PHRASES,
  INNER_LINK_KEYWORDS,
  MAX_BODY_BYTES,
  MAX_INNER_PAGES,
  MAX_PAGES,
  REQUEST_TIMEOUT_MS,
  USER_AGENT,
} from './constants.js'
import {
  countPdfLinks,
  extractJobTitles,
  extractJsonLdTypes,
  extractLinks,
  stripHtml,
} from './html.js'
import { pathAllowed, parseRobotsTxt } from './robots.js'
import {
  buildEvidenceFromPages,
  computeScore,
  confidenceFromPages,
  detectErp,
  detectIcp,
  pickTopWorkflows,
  type SignalBuckets,
} from './scoring.js'
import type { AuditMode, AuditResult, EvidenceItem } from './types.js'
import { sameRegistrableDomain, type NormalizeResult } from './urlNormalize.js'

export type FetchFn = (url: string, init?: RequestInit) => Promise<Response>

const cache = new Map<string, { expires: number; result: AuditResult }>()

type PageCapture = {
  url: string
  text: string
  quotes: { signal: string; detail: string }[]
  html: string
}

function quoteFromText(text: string, pattern: RegExp, signal: string): { signal: string; detail: string } | null {
  const m = text.match(pattern)
  if (!m) return null
  const idx = m.index ?? 0
  const snippet = text.slice(Math.max(0, idx - 40), idx + 80).trim()
  return { signal, detail: snippet.slice(0, 160) }
}

async function fetchText(
  url: string,
  fetchImpl: FetchFn,
  signal: AbortSignal,
): Promise<{ ok: true; status: number; body: string } | { ok: false; status: number }> {
  const res = await fetchImpl(url, {
    redirect: 'follow',
    signal,
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml,text/plain,*/*' },
  })
  if (!res.ok) return { ok: false, status: res.status }
  const raw = await res.text()
  const body = raw.length > MAX_BODY_BYTES ? raw.slice(0, MAX_BODY_BYTES) : raw
  return { ok: true, status: res.status, body }
}

function collectQuotes(text: string): { signal: string; detail: string }[] {
  const quotes: { signal: string; detail: string }[] = []
  const lower = text.toLowerCase()
  const push = (signal: string, re: RegExp) => {
    const q = quoteFromText(text, re, signal)
    if (q) quotes.push(q)
  }
  push('Order intake', /\b(email your po|order form|fax orders|orders@)\b/i)
  push('Quote / RFQ', /\b(request a quote|rfq)\b/i)
  push('AP / payments', /\b(remit to|accounts payable)\b/i)
  push('Portal', /\b(customer portal|online ordering|dealer login)\b/i)
  for (const title of extractJobTitles(text)) {
    quotes.push({ signal: 'Hiring signal', detail: `Job title mention: ${title}` })
  }
  for (const phrase of ICP_PHRASES) {
    if (lower.includes(phrase)) {
      quotes.push({ signal: 'Industry cue', detail: `Matched phrase "${phrase}"` })
      break
    }
  }
  for (const erp of ERP_NAMES) {
    if (lower.includes(erp)) {
      quotes.push({ signal: 'ERP mention', detail: `Mentioned ${erp}` })
      break
    }
  }
  return quotes
}

function rankInnerLinks(links: { href: string; text: string }[], origin: URL): string[] {
  const scored: { url: string; score: number }[] = []
  for (const link of links) {
    try {
      const u = new URL(link.href)
      if (!sameRegistrableDomain(u, origin)) continue
      const label = `${link.text} ${u.pathname}`.toLowerCase()
      let score = 0
      for (const kw of INNER_LINK_KEYWORDS) {
        if (label.includes(kw)) score += 2
      }
      if (score > 0) scored.push({ url: u.toString(), score })
    } catch {
      continue
    }
  }
  scored.sort((a, b) => b.score - a.score)
  const seen = new Set<string>()
  const out: string[] = []
  for (const row of scored) {
    if (seen.has(row.url)) continue
    seen.add(row.url)
    out.push(row.url)
    if (out.length >= MAX_INNER_PAGES) break
  }
  return out
}

export type AuditInput = {
  normalized: Extract<NormalizeResult, { ok: true }>
  industry?: string
  erp?: string
  teamSizeBand?: string
  selfReportedOnly?: boolean
}

export async function runAudit(
  input: AuditInput,
  fetchImpl: FetchFn = globalThis.fetch.bind(globalThis),
): Promise<AuditResult> {
  const { normalized, industry, erp, teamSizeBand, selfReportedOnly } = input
  const cacheKey = `${normalized.cacheKey}|${industry ?? ''}|${erp ?? ''}|${selfReportedOnly ? '1' : '0'}`
  const cached = cache.get(cacheKey)
  if (cached && cached.expires > Date.now()) {
    return structuredClone(cached.result)
  }

  if (selfReportedOnly) {
    const result = buildSelfReported(industry, erp, teamSizeBand)
    cache.set(cacheKey, { expires: Date.now() + CACHE_TTL_MS, result })
    return result
  }

  const started = Date.now()
  const origin = normalized.url
  const pages: PageCapture[] = []
  const pagesChecked: string[] = []
  let mode: AuditMode = 'full read'
  let blocked = false

  const controller = new AbortController()
  const budget = setTimeout(() => controller.abort(), AUDIT_BUDGET_MS)

  try {
    let robotsRules = { disallowed: [] as string[] }
    const robotsUrl = `${origin.protocol}//${origin.host}/robots.txt`
    const robotsRes = await fetchText(robotsUrl, fetchImpl, controller.signal)
    if (robotsRes.ok) {
      robotsRules = parseRobotsTxt(robotsRes.body, USER_AGENT)
    }

    const homepage = origin.origin + '/'
    if (!pathAllowed(robotsRules, new URL(homepage).pathname)) {
      blocked = true
    } else {
      const homeRes = await fetchText(homepage, fetchImpl, controller.signal)
      if (!homeRes.ok) {
        if (homeRes.status === 403 || homeRes.status === 429) blocked = true
        else mode = 'partial read'
      } else {
        const text = stripHtml(homeRes.body)
        pages.push({ url: homepage, text, quotes: collectQuotes(text), html: homeRes.body })
        pagesChecked.push(homepage)
        const inner = rankInnerLinks(extractLinks(homeRes.body, new URL(homepage)), new URL(homepage))
        for (const innerUrl of inner) {
          if (pages.length >= MAX_PAGES) break
          if (Date.now() - started > AUDIT_BUDGET_MS - REQUEST_TIMEOUT_MS) {
            mode = 'partial read'
            break
          }
          const path = new URL(innerUrl).pathname
          if (!pathAllowed(robotsRules, path)) continue
          const res = await fetchText(innerUrl, fetchImpl, controller.signal)
          if (!res.ok) continue
          const t = stripHtml(res.body)
          pages.push({ url: innerUrl, text: t, quotes: collectQuotes(t), html: res.body })
          pagesChecked.push(innerUrl)
        }
      }
    }

    if (blocked && pages.length === 0) {
      mode = 'limited read'
    } else if (pages.length === 1) {
      mode = 'partial read'
    }
  } catch {
    mode = pages.length > 0 ? 'partial read' : 'limited read'
  } finally {
    clearTimeout(budget)
  }

  if (pages.length === 0) {
    const limited = buildLimitedRead(normalized.displayUrl, industry, erp, teamSizeBand)
    cache.set(cacheKey, { expires: Date.now() + CACHE_TTL_MS, result: limited })
    return limited
  }

  const combinedText = pages.map((p) => p.text).join(' ')
  const allLinks = pages.flatMap((p) => extractLinks(p.html, new URL(p.url)))
  const pdfInfo = countPdfLinks(allLinks)

  const buckets: SignalBuckets = {
    orderIntake: /\b(order form|email your po|fax orders|orders@)\b/i.test(combinedText),
    quoteRfq: /\b(request a quote|rfq)\b/i.test(combinedText),
    documentsHeavy: pdfInfo.count > 0 || /\b(credit application|w-9|vendor form)\b/i.test(combinedText),
    apPayments: /\b(remit to|accounts payable|invoice submission)\b/i.test(combinedText),
    logistics: /\b(bill of lading|proof of delivery)\b/i.test(combinedText),
    construction: /\b(submittal|change order)\b/i.test(combinedText),
    portalMention: /\b(customer portal|vendor portal|dealer login)\b/i.test(combinedText),
    onlineOrdering: /\bonline ordering\b/i.test(combinedText),
    orderForms: /\bdownload\b.*\bform\b|order form/i.test(combinedText),
    hiring: extractJobTitles(combinedText).length > 0,
    icp: detectIcp(combinedText) || Boolean(industry),
    erpNamed: detectErp(combinedText, erp),
    pdfCount: pdfInfo.count,
  }

  const evidence: EvidenceItem[] = buildEvidenceFromPages(pages)
  if (pdfInfo.count > 0) {
    evidence.push({
      signal: 'Linked PDFs',
      page: pages[0]?.url ?? normalized.displayUrl,
      detail: `${pdfInfo.count} PDF link(s) such as ${pdfInfo.samples.join(', ') || 'catalog files'}`,
    })
  }

  const { score, components } = computeScore(buckets, evidence, erp)
  const innerCount = Math.max(0, pagesChecked.length - 1)
  const confidence = confidenceFromPages(innerCount, mode)

  const jsonLdTypes = pages.flatMap((p) => extractJsonLdTypes(p.html))

  const result: AuditResult = {
    url: normalized.displayUrl,
    mode,
    confidence,
    score,
    scoreMax: 100,
    scoreNote:
      'Back-Office Paperwork Score is a prioritization aid from public pages only, not a measurement of internal operations.',
    components,
    evidence,
    topWorkflows: pickTopWorkflows(buckets, evidence),
    aiReadability: {
      jsonLdTypes: [...new Set(jsonLdTypes)].slice(0, 12),
      hasLlmsTxt: false,
      hasSitemap: false,
      robotsAiBots: [],
      note: 'Some sites require JavaScript to show navigation; static HTML may miss content.',
    },
    pagesChecked,
    industryHints: ICP_PHRASES.filter((p) => combinedText.toLowerCase().includes(p)).slice(0, 6),
    erpHints: ERP_NAMES.filter((e) => combinedText.toLowerCase().includes(e)).slice(0, 4),
    selfReported: industry || erp || teamSizeBand ? { industry, erp, teamSizeBand } : undefined,
  }

  try {
    const llms = await fetchText(`${origin.origin}/llms.txt`, fetchImpl, AbortSignal.timeout(3000))
    if (llms.ok) result.aiReadability.hasLlmsTxt = true
    const sm = await fetchText(`${origin.origin}/sitemap.xml`, fetchImpl, AbortSignal.timeout(3000))
    if (sm.ok) result.aiReadability.hasSitemap = true
  } catch {
    // optional files
  }

  cache.set(cacheKey, { expires: Date.now() + CACHE_TTL_MS, result })
  return result
}

function buildLimitedRead(
  displayUrl: string,
  industry?: string,
  erp?: string,
  teamSizeBand?: string,
): AuditResult {
  return {
    url: displayUrl,
    mode: 'limited read',
    confidence: 'Low',
    score: industry || erp ? 35 : 15,
    scoreMax: 100,
    scoreNote:
      'Could not read the public site (blocked, timeout, or unreachable). Scores are not reliable until the site can be read or you supply self-reported inputs.',
    components: [],
    evidence: [
      {
        signal: 'Fetch status',
        page: displayUrl,
        detail: 'Homepage could not be read. Try again later or answer the short self-reported questions.',
      },
    ],
    topWorkflows: pickTopWorkflows(
      {
        orderIntake: false,
        quoteRfq: false,
        documentsHeavy: false,
        apPayments: false,
        logistics: false,
        construction: false,
        portalMention: false,
        onlineOrdering: false,
        orderForms: false,
        hiring: false,
        icp: Boolean(industry),
        erpNamed: Boolean(erp),
        pdfCount: 0,
      },
      [],
    ),
    aiReadability: {
      jsonLdTypes: [],
      hasLlmsTxt: false,
      hasSitemap: false,
      robotsAiBots: [],
      note: 'Limited read mode. No AI readability files checked.',
    },
    pagesChecked: [],
    industryHints: industry ? [industry] : [],
    erpHints: erp ? [erp] : [],
    selfReported: { industry, erp, teamSizeBand },
  }
}

function buildSelfReported(industry?: string, erp?: string, teamSizeBand?: string): AuditResult {
  const buckets: SignalBuckets = {
    orderIntake: true,
    quoteRfq: false,
    documentsHeavy: false,
    apPayments: false,
    logistics: false,
    construction: industry?.toLowerCase().includes('construction') ?? false,
    portalMention: false,
    onlineOrdering: false,
    orderForms: true,
    hiring: false,
    icp: Boolean(industry),
    erpNamed: Boolean(erp),
    pdfCount: 0,
  }
  const evidence: EvidenceItem[] = [
    {
      signal: 'Self-reported',
      page: 'user input',
      detail: `Industry: ${industry ?? 'not provided'}; ERP: ${erp ?? 'not provided'}; team size: ${teamSizeBand ?? 'not provided'}`,
    },
  ]
  const { score, components } = computeScore(buckets, evidence, erp)
  return {
    url: 'self-reported',
    mode: 'self-reported',
    confidence: 'Low',
    score: Math.max(score, 25),
    scoreMax: 100,
    scoreNote: 'Score based on your answers only, not on public website evidence.',
    components,
    evidence,
    topWorkflows: pickTopWorkflows(buckets, evidence),
    aiReadability: {
      jsonLdTypes: [],
      hasLlmsTxt: false,
      hasSitemap: false,
      robotsAiBots: [],
      note: 'No website fetch in self-reported mode.',
    },
    pagesChecked: [],
    industryHints: industry ? [industry] : [],
    erpHints: erp ? [erp] : [],
    selfReported: { industry, erp, teamSizeBand },
  }
}

/** Test hook: force limited read path without network. */
export function runAuditWithBlockedFetch(
  normalized: Extract<NormalizeResult, { ok: true }>,
  fetchImpl: FetchFn,
): Promise<AuditResult> {
  return runAudit({ normalized }, fetchImpl)
}