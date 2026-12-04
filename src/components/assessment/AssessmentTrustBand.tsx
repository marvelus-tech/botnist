import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentTrustBand() {
  const { trust } = staffAssessmentPage
  return (
    <AssessmentSection fullBleed className="!py-0">
      <div className="relative">
        <img
          src={trust.imageSrc}
          alt={trust.imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
          width={1920}
          height={900}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-ink/80" />
        <div className="relative mx-auto max-w-[var(--max-content)] px-[var(--space-page)] py-16 text-paper md:py-24">
          <ul className="grid gap-12 md:grid-cols-3">
            {trust.columns.map((col) => (
              <li key={col.title}>
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-paper/70">{col.eyebrow}</p>
                <h2 className="font-display mt-3 text-2xl">{col.title}</h2>
                <p className="mt-3 leading-relaxed text-paper/85">{col.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AssessmentSection>
  )
}