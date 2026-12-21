import type { ArticleBlock } from '../../content/fieldNotes'
import { Link } from 'react-router-dom'

type ArticleBodyProps = {
  blocks: ArticleBlock[]
}

export function ArticleBody({ blocks }: ArticleBodyProps) {
  return (
    <div className="article-body space-y-5 font-body text-lg leading-relaxed text-ink">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`
        switch (block.type) {
          case 'paragraph':
            return (
              <p key={key} className="text-muted">
                {linkifyInternal(block.text)}
              </p>
            )
          case 'heading':
            return block.level === 2 ? (
              <h2
                key={key}
                className="font-display mt-10 text-2xl text-balance text-ink first:mt-0 md:text-3xl"
              >
                {block.text}
              </h2>
            ) : (
              <h3 key={key} className="font-display mt-8 text-xl text-ink">
                {block.text}
              </h3>
            )
          case 'list':
            return (
              <ul key={key} className="list-disc space-y-2 pl-6 text-muted">
                {block.items.map((item) => (
                  <li key={item.slice(0, 40)}>{item}</li>
                ))}
              </ul>
            )
          case 'callout':
            return (
              <aside
                key={key}
                className="border-l-4 border-ink bg-paper px-5 py-4 text-base text-muted"
              >
                {block.text}
              </aside>
            )
          case 'pullquote':
            return (
              <blockquote
                key={key}
                className="font-display border-y border-line py-6 text-xl text-balance text-ink md:text-2xl"
              >
                {block.text}
              </blockquote>
            )
          default:
            return null
        }
      })}
    </div>
  )
}

const INTERNAL_PHRASES: { phrase: string; to: string }[] = [
  { phrase: 'Business Assessment', to: '/assessment' },
  { phrase: 'Business Assessment', to: '/assessment' },
  { phrase: 'hire form', to: '/hire' },
  { phrase: 'distribution guide', to: '/distribution' },
  { phrase: 'manufacturing guide', to: '/manufacturing' },
]

function linkifyInternal(text: string) {
  const lower = text.toLowerCase()
  for (const { phrase, to } of INTERNAL_PHRASES) {
    const idx = lower.indexOf(phrase)
    if (idx === -1) continue
    const before = text.slice(0, idx)
    const match = text.slice(idx, idx + phrase.length)
    const after = text.slice(idx + phrase.length)
    return (
      <>
        {before}
        <Link to={to} className="underline decoration-1 underline-offset-4 hover:text-ink">
          {match}
        </Link>
        {after}
      </>
    )
  }
  return text
}