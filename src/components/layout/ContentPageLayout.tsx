import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { GuidePhoto, type GuidePhotoProps } from '../guides/GuidePhoto'
import { SiteFooter } from './SiteFooter'
import { SiteShell } from './SiteShell'

export type ContentBreadcrumb = { label: string; href?: string }

type ContentPageLayoutProps = {
  breadcrumbs: ContentBreadcrumb[]
  eyebrow: string
  title: string
  intro: ReactNode
  children: ReactNode
  articleDates?: { published: string; modified: string }
  /** Column-width hero photo (not full-bleed). */
  heroImage?: GuidePhotoProps
}

export function ContentPageLayout({
  breadcrumbs,
  eyebrow,
  title,
  intro,
  children,
  articleDates,
  heroImage,
}: ContentPageLayoutProps) {
  return (
    <SiteShell layout="marketing" showSideNav={false}>
      <div className="flex flex-1 flex-col">
      <article className="flex-1 pb-4">
        <header className="mx-auto max-w-[var(--max-content)] px-[var(--space-page)] pt-8 md:pt-12">
          <nav aria-label="Breadcrumb" className="font-mono text-[10px] uppercase tracking-widest text-muted">
            <ol className="flex flex-wrap items-center gap-2">
              {breadcrumbs.map((item, index) => (
                <li key={`${item.label}-${index}`} className="flex items-center gap-2">
                  {index > 0 ? <span aria-hidden className="opacity-40">/</span> : null}
                  {item.href ? (
                    <Link to={item.href} className="hover:text-ink hover:underline">
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-ink">{item.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{eyebrow}</p>
          <h1 className="font-display mt-2 max-w-3xl text-4xl text-balance md:text-5xl">{title}</h1>
          <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{intro}</div>
          {heroImage ? (
            <div className="mt-8 w-full">
              <GuidePhoto {...heroImage} />
            </div>
          ) : null}
          {articleDates ? (
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              <time dateTime={articleDates.published}>Published {articleDates.published}</time>
              {articleDates.modified !== articleDates.published ? (
                <>
                  {' '}
                  · <time dateTime={articleDates.modified}>Updated {articleDates.modified}</time>
                </>
              ) : null}
            </p>
          ) : null}
        </header>
        <div className="mx-auto max-w-[var(--max-content)] px-[var(--space-page)]">{children}</div>
      </article>
      <SiteFooter />
      </div>
    </SiteShell>
  )
}