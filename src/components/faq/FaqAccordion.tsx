import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import type { FaqBlock } from '../../config/site'

type FaqAccordionProps = {
  block: FaqBlock
  idPrefix: string
  defaultOpenIndex?: number | null
}

function FaqCta({
  label,
  href,
  external,
}: {
  label: string
  href: string
  external?: boolean
}) {
  const inner = (
  <>
      <span>{label}</span>
      <span
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-ink/[0.06] text-ink"
        aria-hidden
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M3 11L11 3M11 3H5M11 3V9"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </>
  )

  const className =
    'mt-8 inline-flex min-h-11 items-center gap-3 font-body text-sm font-medium text-ink underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

  if (external || href.startsWith('http')) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {inner}
      </a>
    )
  }

  if (href.startsWith('#')) {
    return (
      <a href={href} className={className}>
        {inner}
      </a>
    )
  }

  return (
    <Link to={href} className={className}>
      {inner}
    </Link>
  )
}

function PanelGrid({
  answer,
  imageSrc,
  imageAlt,
  cta,
}: {
  answer: string
  imageSrc?: string
  imageAlt?: string
  cta?: FaqBlock['items'][number]['cta']
}) {
  const hasImage = Boolean(imageSrc && imageAlt)

  return (
    <div
      className={
        hasImage
          ? 'grid gap-8 pb-8 pt-4 md:grid-cols-[1fr_min(42%,17.5rem)] md:items-start'
          : 'pb-8 pt-4'
      }
    >
      <div>
        <p className="font-body text-base leading-relaxed text-muted">{answer}</p>
        {cta ? (
          <FaqCta label={cta.label} href={cta.href} external={cta.external} />
        ) : null}
      </div>
      {hasImage ? (
        <img
          src={imageSrc}
          alt={imageAlt ?? ''}
          width={280}
          height={210}
          loading="lazy"
          decoding="async"
          className="w-full rounded-[1.25rem] object-cover md:max-h-52"
        />
      ) : null}
    </div>
  )
}

export function FaqAccordion({ block, idPrefix, defaultOpenIndex = 0 }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex ?? null)
  const baseId = useId().replace(/:/g, '')

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index))
  }

  const headingId = `${idPrefix}-heading`

  return (
    <>
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{block.eyebrow}</p>
      <h2 id={headingId} className="font-display mt-2 text-4xl text-balance md:text-[2.75rem] md:leading-tight">
        {block.title}
      </h2>
      <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-muted">{block.intro}</p>

      <div className="mt-10 rounded-2xl bg-ink/[0.035] px-4 md:px-8">
        <ul className="divide-y divide-line">
          {block.items.map((item, index) => {
            const isOpen = openIndex === index
            const buttonId = `${idPrefix}-${baseId}-btn-${index}`
            const panelId = `${idPrefix}-${baseId}-panel-${index}`

            return (
              <li key={item.question}>
                <h3 className="font-body text-lg font-medium text-ink md:text-xl">
                  <button
                    type="button"
                    id={buttonId}
                    className="flex w-full items-center justify-between gap-4 py-6 text-left"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(index)}
                  >
                    <span className="pr-4">{item.question}</span>
                    <span
                      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-ink/[0.06] font-mono text-lg leading-none text-ink transition-transform duration-200 motion-reduce:transition-none ${isOpen ? 'rotate-45' : ''}`}
                      aria-hidden
                    >
                      +
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className={isOpen ? 'block' : 'hidden'}
                >
                  <PanelGrid
                    answer={item.answer}
                    imageSrc={item.imageSrc}
                    imageAlt={item.imageAlt}
                    cta={item.cta}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}