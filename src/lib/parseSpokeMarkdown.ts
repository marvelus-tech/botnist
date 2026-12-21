export type SpokeBlock =
  | { type: 'heading'; level: 1 | 2 | 3; parts: SpokeInlinePart[] }
  | { type: 'paragraph'; parts: SpokeInlinePart[] }
  | { type: 'list'; ordered: boolean; items: SpokeInlinePart[][] }
  | { type: 'table'; headers: string[]; rows: string[][] }

export type SpokeInlinePart =
  | { type: 'text'; value: string }
  | { type: 'strong'; value: string }
  | { type: 'external'; href: string; label: string }
  | { type: 'internal'; href: string; label: string }

const LINK_RE = /\[([^\]]+)\]\(([^)]+)\)/g
const BOLD_RE = /\*\*([^*]+)\*\*/g

function botnistPath(href: string): string | null {
  try {
    const url = new URL(href, 'https://botnist.com')
    if (url.hostname !== 'botnist.com' && url.hostname !== 'www.botnist.com') return null
    return url.pathname
  } catch {
    return null
  }
}

/** Normalize bold-wrapped links and stray bold markers so visitors never see literal `**`. */
function normalizeInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*\[([^\]]+)\]\(([^)]+)\)\*\*/g, '[$1]($2)')
    .replace(/\*\*(?=\[)/g, '')
    .replace(/(?<=\))\*\*/g, '')
    .replace(/\*\*\/([a-z0-9-]+)\*\*/gi, '[$1](https://botnist.com/$1)')
}

export function parseInline(text: string): SpokeInlinePart[] {
  const normalized = normalizeInlineMarkdown(text)
  const parts: SpokeInlinePart[] = []
  let cursor = 0
  const combined: { index: number; len: number; kind: 'link' | 'bold'; match: RegExpExecArray }[] = []

  LINK_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = LINK_RE.exec(normalized)) !== null) {
    combined.push({ index: m.index, len: m[0].length, kind: 'link', match: m })
  }
  BOLD_RE.lastIndex = 0
  while ((m = BOLD_RE.exec(normalized)) !== null) {
    const overlaps = combined.some(
      (c) => m!.index >= c.index && m!.index < c.index + c.len,
    )
    if (!overlaps) combined.push({ index: m.index, len: m[0].length, kind: 'bold', match: m })
  }
  combined.sort((a, b) => a.index - b.index)

  for (const token of combined) {
    if (token.index > cursor) {
      parts.push({ type: 'text', value: normalized.slice(cursor, token.index) })
    }
    if (token.kind === 'link') {
      const label = token.match[1]
      const href = token.match[2]
      const internal = botnistPath(href)
      parts.push(
        internal
          ? { type: 'internal', href: internal, label }
          : { type: 'external', href, label },
      )
    } else {
      parts.push({ type: 'strong', value: token.match[1] })
    }
    cursor = token.index + token.len
  }
  if (cursor < normalized.length) parts.push({ type: 'text', value: normalized.slice(cursor) })
  if (parts.length === 0) parts.push({ type: 'text', value: normalized })
  return parts
}

function isTableRow(line: string) {
  return line.trim().startsWith('|') && line.includes('|')
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())
}

export function parseSpokeMarkdown(source: string): SpokeBlock[] {
  const withoutSeoNotes = source.replace(/<!--[\s\S]*?-->/g, '')
  const lines = withoutSeoNotes.replace(/\r\n/g, '\n').split('\n')
  const blocks: SpokeBlock[] = []
  let i = 0

  const flushParagraph = (buf: string[]) => {
    const text = buf.join(' ').trim()
    if (text) blocks.push({ type: 'paragraph', parts: parseInline(text) })
    buf.length = 0
  }

  const paraBuf: string[] = []

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (trimmed === '') {
      flushParagraph(paraBuf)
      i += 1
      continue
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushParagraph(paraBuf)
      i += 1
      continue
    }

    if (isTableRow(trimmed)) {
      flushParagraph(paraBuf)
      const tableLines: string[] = []
      while (i < lines.length && isTableRow(lines[i].trim())) {
        tableLines.push(lines[i].trim())
        i += 1
      }
      const headers = parseTableRow(tableLines[0])
      const rows = tableLines
        .slice(2)
        .filter((row) => !row.includes('---'))
        .map(parseTableRow)
      blocks.push({ type: 'table', headers, rows })
      continue
    }

    const h3 = trimmed.match(/^### (.+)/)
    const h2 = trimmed.match(/^## (.+)/)
    const h1 = trimmed.match(/^# (.+)/)
    if (h1 || h2 || h3) {
      flushParagraph(paraBuf)
      const level = h1 ? 1 : h2 ? 2 : 3
      const text = (h1 || h2 || h3)![1]
      blocks.push({ type: 'heading', level: level as 1 | 2 | 3, parts: parseInline(text) })
      i += 1
      continue
    }

    const ul = trimmed.match(/^[-*] (.+)/)
    const ol = trimmed.match(/^\d+\. (.+)/)
    if (ul || ol) {
      flushParagraph(paraBuf)
      const ordered = Boolean(ol)
      const items: SpokeInlinePart[][] = []
      while (i < lines.length) {
        const t = lines[i].trim()
        const bullet = t.match(/^[-*] (.+)/)
        const num = t.match(/^\d+\. (.+)/)
        if (ordered && num) {
          items.push(parseInline(num[1]))
          i += 1
        } else if (!ordered && bullet) {
          items.push(parseInline(bullet[1]))
          i += 1
        } else break
      }
      blocks.push({ type: 'list', ordered, items })
      continue
    }

    paraBuf.push(trimmed)
    i += 1
  }
  flushParagraph(paraBuf)
  return blocks
}

const QUESTION_START =
  /^(how|what|when|where|why|does|do|can|is|are|which|should|will)\b/i

export function faqEntriesFromBlocks(blocks: SpokeBlock[]): { question: string; answer: string }[] {
  const faqs: { question: string; answer: string }[] = []
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i]
    if (block.type !== 'heading' || block.level !== 2) continue
    const q = block.parts.map((p) => ('value' in p ? p.value : p.label)).join('').trim()
    if (!q.endsWith('?') && !QUESTION_START.test(q)) continue

    const answerParts: string[] = []
    let j = i + 1
    while (j < blocks.length) {
      const next = blocks[j]
      if (next.type === 'heading' && next.level <= 2) break
      if (next.type === 'paragraph') {
        answerParts.push(next.parts.map((p) => ('value' in p ? p.value : p.label)).join(''))
      } else if (next.type === 'list' && answerParts.length === 0) {
        answerParts.push(next.items.map((item) => item.map((p) => ('value' in p ? p.value : p.label)).join('')).join(' '))
      }
      j += 1
      if (answerParts.join(' ').length > 400) break
    }
    const answer = answerParts.join(' ').trim()
    if (answer.length > 40) faqs.push({ question: q, answer })
    if (faqs.length >= 6) break
  }
  return faqs
}