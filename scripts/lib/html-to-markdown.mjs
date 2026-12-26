/**
 * Strip site chrome and convert prerendered #root HTML to clean Markdown-ish text.
 */

/** @param {string} html */
export function stripSiteChrome(html) {
  let out = html
  out = out.replace(/<script[\s\S]*?<\/script>/gi, '')
  out = out.replace(/<footer[\s\S]*?<\/footer>/gi, '')
  out = out.replace(/<header class="(?:sticky|absolute)[\s\S]*?<\/header>/gi, '')
  return out
}

/** @param {string} html */
function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
}

/** @param {string} html */
export function htmlToMarkdown(html) {
  let out = stripSiteChrome(html)
  out = out.replace(/<br\s*\/?>/gi, '\n')
  out = out.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_, inner) => `\n# ${stripTags(inner).trim()}\n\n`)
  out = out.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, inner) => `\n## ${stripTags(inner).trim()}\n\n`)
  out = out.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, inner) => `\n### ${stripTags(inner).trim()}\n\n`)
  out = out.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, (_, inner) => `\n#### ${stripTags(inner).trim()}\n\n`)
  out = out.replace(/<dt[^>]*>([\s\S]*?)<\/dt>/gi, (_, inner) => `\n**${stripTags(inner).trim()}**\n\n`)
  out = out.replace(/<dd[^>]*>([\s\S]*?)<\/dd>/gi, (_, inner) => `${stripTags(inner).trim()}\n\n`)
  out = out.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `- ${stripTags(inner).trim()}\n`)
  out = out.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => {
    const text = stripTags(label).trim()
    if (href.startsWith('/')) return `[${text}](https://botnist.com${href})`
    if (href.startsWith('http')) return `[${text}](${href})`
    return text
  })
  out = out.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_, inner) => `${stripTags(inner).trim()}\n\n`)
  out = out.replace(/<[^>]+>/g, ' ')
  out = decodeEntities(out)
  out = out.replace(/[ \t]+\n/g, '\n')
  out = out.replace(/\n{3,}/g, '\n\n')
  return out.trim()
}

/** @param {string} html */
function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

/** @param {string} html */
export function extractH1(html) {
  const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
  return m ? stripTags(m[1]) : ''
}

/** @param {string} fullHtml */
export function rootInnerHtml(fullHtml) {
  const m = fullHtml.match(/<div id="root">([\s\S]*)<\/div>\s*<script/i)
  return m?.[1] ?? ''
}