import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

export type NormalizeResult =
  | { ok: true; url: URL; displayUrl: string; cacheKey: string }
  | { ok: false; message: string }

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number(p))
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return true
  const [a, b] = parts
  if (a === 10) return true
  if (a === 127) return true
  if (a === 0) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  return false
}

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase()
  if (h === 'localhost' || h.endsWith('.localhost')) return true
  if (h === 'metadata.google.internal') return true
  if (isIP(h)) {
    if (h.includes(':')) return true
    return isPrivateIpv4(h)
  }
  return false
}

export function extractFirstUrl(input: string): string | null {
  const trimmed = input.trim()
  const urlMatch = trimmed.match(/https?:\/\/[^\s<>"')]+/i)
  if (urlMatch) return urlMatch[0]
  const domainMatch = trimmed.match(
    /(?:^|[\s(])([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)(?:\/[^\s)]*)?/i,
  )
  if (domainMatch) return domainMatch[1]
  return null
}

export async function normalizeCompanyUrl(raw: string): Promise<NormalizeResult> {
  const fragment = extractFirstUrl(raw)
  if (!fragment) {
    return { ok: false, message: 'Paste a company website URL (for example acme-distribution.com).' }
  }

  let candidate = fragment
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`
  }

  let parsed: URL
  try {
    parsed = new URL(candidate)
  } catch {
    return { ok: false, message: 'That URL did not parse. Check the spelling and try again.' }
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, message: 'Only http and https URLs are supported.' }
  }

  if (parsed.username || parsed.password) {
    return { ok: false, message: 'URLs with embedded credentials are not supported.' }
  }

  const port = parsed.port ? Number(parsed.port) : parsed.protocol === 'https:' ? 443 : 80
  if (port !== 80 && port !== 443) {
    return { ok: false, message: 'Only standard web ports (80 and 443) are supported.' }
  }

  const host = parsed.hostname.toLowerCase()
  if (isBlockedHost(host)) {
    return { ok: false, message: 'That host is not allowed for a public website audit.' }
  }

  try {
    const records = await lookup(host, { all: true })
    for (const rec of records) {
      if (isBlockedHost(rec.address)) {
        return { ok: false, message: 'That host resolves to a private network address.' }
      }
    }
  } catch {
    return { ok: false, message: 'That domain did not resolve. Check the spelling and try again.' }
  }

  parsed.hash = ''
  const cacheKey = host.replace(/^www\./, '')
  const displayUrl = `${parsed.protocol}//${parsed.host}${parsed.pathname === '/' ? '' : parsed.pathname}`

  return { ok: true, url: parsed, displayUrl, cacheKey }
}

export function sameRegistrableDomain(a: URL, b: URL): boolean {
  const strip = (h: string) => h.toLowerCase().replace(/^www\./, '')
  return strip(a.hostname) === strip(b.hostname)
}