import { Link } from 'react-router-dom'
import { FieldNoteCard } from '../components/fieldNotes/FieldNoteCard'
import { FooterSection } from '../components/sections/FooterSection'
import { SiteShell } from '../components/layout/SiteShell'
import { JsonLd } from '../components/seo/JsonLd'
import { fieldNoteArticles, fieldNotesHub } from '../content/fieldNotes'
import { seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { fieldNotesHubJsonLd } from '../lib/structuredData'

export function FieldNotesIndexPage() {
  usePageMeta(seo.fieldNotes)

  return (
    <SiteShell layout="marketing">
      <JsonLd data={fieldNotesHubJsonLd()} />
      <div className="flex flex-1 flex-col">
        <div className="mx-auto max-w-[var(--max-content)] flex-1 px-[var(--space-page)] py-10 md:py-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{fieldNotesHub.label}</p>
          <h1
            id="field-notes-heading"
            className="font-display mt-3 text-4xl text-balance md:text-5xl"
          >
            {fieldNotesHub.headline}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{fieldNotesHub.subline}</p>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">{fieldNotesHub.bodyIntro}</p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            Related:{' '}
            <Link to="/order-entry" className="font-medium text-ink underline underline-offset-2">
              Order entry hub
            </Link>
            ,{' '}
            <Link to="/sample-order-entry" className="font-medium text-ink underline underline-offset-2">
              Sample workflow
            </Link>
            , and the{' '}
            <Link to="/assessment" className="font-medium text-ink underline underline-offset-2">
              Business Assessment
            </Link>
            .
          </p>

          <div className="mt-12 space-y-8">
            {fieldNoteArticles.map((article) => (
              <FieldNoteCard key={article.slug} article={article} />
            ))}
          </div>
        </div>
        <div className="mx-auto max-w-[var(--max-content)] px-[var(--space-page)]">
          <FooterSection />
        </div>
      </div>
    </SiteShell>
  )
}