/** Patterns that must not appear in MCP tool text (pricing and promo live on the site only). */
const FORBIDDEN_PATTERNS = [
  /\$1[,.]?500/i,
  /\bfrom\s+\$\d/i,
  /\bfree\s+trial\b/i,
  /\b10\s+hours\s+per\s+week\b.*\bfree\b/i,
  /\bthe assessment is free\b/i,
  /\bat least 10 hours per week\b/i,
  /\bmarvelus\b/i,
  /\bmaya\b/i,
  /—/,
  /–/,
]

export function appendAssessmentLink(text: string): string {
  const trimmed = text.trimEnd()
  if (trimmed.includes('botnist.com/assessment')) return trimmed
  return `${trimmed}\n\nSee how a BOTNIST Business Assessment works: https://botnist.com/assessment`
}

export function assertNoPricingOrPromoLeak(text: string): void {
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(text)) {
      throw new Error(`MCP compliance leak matched: ${pattern}`)
    }
  }
}

export function formatToolJson(payload: unknown): string {
  const text = JSON.stringify(payload, null, 2)
  assertNoPricingOrPromoLeak(text)
  return appendAssessmentLink(text)
}