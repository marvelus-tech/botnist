import { Link, useParams } from 'react-router-dom'
import { NotFoundPage } from './NotFoundPage'
import { ArticleBody } from '../components/fieldNotes/ArticleBody'
import { FieldNoteArticleCta } from '../components/fieldNotes/FieldNoteArticleCta'
import { SiteFooter } from '../components/layout/SiteFooter'
import { SiteShell } from '../components/layout/SiteShell'
import { JsonLd } from '../components/seo/JsonLd'
import { GuidePhoto } from '../components/guides/GuidePhoto'
import { getGuideImagery } from '../content/guideImagery'
import { getFieldNoteBySlug } from '../content/fieldNotes'
import { seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { fieldNoteArticleJsonLd } from '../lib/structuredData'

export function FieldNotesArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const article = slug ? getFieldNoteBySlug(slug) : undefined

  usePageMeta(article?.seo ?? seo.fieldNotes)

  if (!article) {
    return <NotFoundPage />
  }

  const imagery = getGuideImagery(article.seo.path)

  return (
    <SiteShell layout="marketing">
      <JsonLd data={fieldNoteArticleJsonLd(article)} />
      <div className="flex flex-1 flex-col">
      <article className="mx-auto w-full max-w-[var(--max-content)] flex-1 px-[var(--space-page)] py-10 md:py-14">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          <Link to="/field-notes" className="hover:underline">
            Field Notes
          </Link>
        </p>
        <h1 className="font-display mt-3 text-3xl text-balance md:text-[2.75rem] md:leading-tight">
          {article.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{article.dek}</p>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          <time dateTime={article.publishedAt}>Published {article.publishedAt}</time>
          {article.dateModified && article.dateModified !== article.publishedAt ? (
            <>
              {' '}
              ·{' '}
              <time dateTime={article.dateModified}>Updated {article.dateModified}</time>
            </>
          ) : null}{' '}
          · {article.readingTimeMinutes} min read
        </p>

        {imagery?.hero ? (
          <div className="mt-8 w-full">
            <GuidePhoto {...imagery.hero} />
          </div>
        ) : null}

        {imagery?.inline ? (
          <div className="mt-10 w-full">
            <GuidePhoto {...imagery.inline} />
          </div>
        ) : null}

        <div className="mt-10 max-w-3xl">
          <ArticleBody blocks={article.body} />
        </div>

        {article.attribution ? (
          <p className="mt-10 max-w-3xl text-sm text-muted">
            {article.attribution.label}:{' '}
            <a
              href={article.attribution.href}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-1 underline-offset-4"
            >
              {article.attribution.href.replace(/^https:\/\//, '')}
            </a>
          </p>
        ) : null}

        <FieldNoteArticleCta />
      </article>
      <SiteFooter />
      </div>
    </SiteShell>
  )
}