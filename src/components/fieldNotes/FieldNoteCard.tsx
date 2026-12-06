import { Link } from 'react-router-dom'
import type { FieldNoteArticle } from '../../content/fieldNotes'

type FieldNoteCardProps = {
  article: FieldNoteArticle
}

export function FieldNoteCard({ article }: FieldNoteCardProps) {
  const href = `/field-notes/${article.slug}`
  return (
    <article className="border border-line bg-paper p-6 md:p-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        {article.publishedAt} · {article.readingTimeMinutes} min read
      </p>
      <h2 className="font-display mt-3 text-2xl text-balance">
        <Link to={href} className="hover:underline">
          {article.title}
        </Link>
      </h2>
      <p className="mt-3 leading-relaxed text-muted">{article.dek}</p>
      <Link
        to={href}
        className="mt-6 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
      >
        Read note
      </Link>
    </article>
  )
}