import { Link } from 'react-router-dom'
import type { SpokeBlock, SpokeInlinePart } from '../../lib/parseSpokeMarkdown'
import { parseInline } from '../../lib/parseSpokeMarkdown'

type SpokeArticleBodyProps = {
  blocks: SpokeBlock[]
}

export function SpokeArticleBody({ blocks }: SpokeArticleBodyProps) {
  return (
    <div className="article-body space-y-5 font-body text-lg leading-relaxed text-ink">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`
        switch (block.type) {
          case 'heading':
            if (block.level === 1) return null
            return block.level === 2 ? (
              <h2
                key={key}
                className="font-display mt-10 text-2xl text-balance text-ink first:mt-0 md:text-3xl"
              >
                <InlineParts parts={block.parts} />
              </h2>
            ) : (
              <h3 key={key} className="font-display mt-8 text-xl text-ink">
                <InlineParts parts={block.parts} />
              </h3>
            )
          case 'paragraph':
            return (
              <p key={key} className="text-muted">
                <InlineParts parts={block.parts} />
              </p>
            )
          case 'list':
            if (block.ordered) {
              return (
                <ol key={key} className="list-decimal space-y-2 pl-6 text-muted">
                  {block.items.map((item, itemIndex) => (
                    <li key={itemIndex}>
                      <InlineParts parts={item} />
                    </li>
                  ))}
                </ol>
              )
            }
            return (
              <ul key={key} className="list-disc space-y-2 pl-6 text-muted">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>
                    <InlineParts parts={item} />
                  </li>
                ))}
              </ul>
            )
          case 'table':
            return (
              <div key={key} className="overflow-x-auto">
                <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line">
                      {block.headers.map((header) => (
                        <th
                          key={header}
                          scope="col"
                          className="py-3 pr-4 font-body text-sm font-semibold text-ink"
                        >
                          <InlineParts parts={parseCell(header)} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex} className="border-b border-line align-top">
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="py-3 pr-4 text-muted">
                            <InlineParts parts={parseCell(cell)} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          default:
            return null
        }
      })}
    </div>
  )
}

function parseCell(cell: string): SpokeInlinePart[] {
  return parseInline(cell)
}

function InlineParts({ parts }: { parts: SpokeInlinePart[] }) {
  return (
    <>
      {parts.map((part, index) => {
        if (part.type === 'text') return <span key={index}>{part.value}</span>
        if (part.type === 'strong') return <strong key={index} className="font-medium text-ink">{part.value}</strong>
        if (part.type === 'internal') {
          return (
            <Link
              key={index}
              to={part.href}
              className="underline decoration-1 underline-offset-4 hover:text-ink"
            >
              {part.label}
            </Link>
          )
        }
        return (
          <a
            key={index}
            href={part.href}
            target="_blank"
            rel="noreferrer"
            className="underline decoration-1 underline-offset-4"
          >
            {part.label}
          </a>
        )
      })}
    </>
  )
}