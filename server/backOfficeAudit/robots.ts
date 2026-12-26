export type RobotsRules = { disallowed: string[] }

export function parseRobotsTxt(body: string, userAgent: string): RobotsRules {
  const lines = body.split(/\r?\n/)
  const disallowed: string[] = []
  let applies = false
  let sawSpecific = false

  for (const raw of lines) {
    const line = raw.split('#')[0]?.trim() ?? ''
    if (!line) continue
    const [directive, ...rest] = line.split(':')
    const value = rest.join(':').trim()
    const key = directive.trim().toLowerCase()

    if (key === 'user-agent') {
      const ua = value.toLowerCase()
      if (ua === '*' || userAgent.toLowerCase().includes(ua) || ua.includes('botnist')) {
        applies = true
        if (ua !== '*') sawSpecific = true
      } else if (sawSpecific) {
        applies = false
      }
    } else if (key === 'disallow' && applies && value) {
      disallowed.push(value)
    }
  }

  return { disallowed }
}

export function pathAllowed(rules: RobotsRules, path: string): boolean {
  for (const prefix of rules.disallowed) {
    if (prefix === '/') return false
    if (path.startsWith(prefix)) return false
  }
  return true
}