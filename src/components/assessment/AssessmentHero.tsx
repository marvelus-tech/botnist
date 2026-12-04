import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentHero() {
  const { hero } = staffAssessmentPage
  return (
    <AssessmentSection fullBleed className="!py-0">
      <div className="relative min-h-[60vh] md:min-h-[70vh]">
        <img
          src={hero.imageSrc}
          alt={hero.imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
          width={1920}
          height={1080}
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/70 to-paper/20" />
        <div className="relative mx-auto flex min-h-[60vh] max-w-[var(--max-content)] flex-col justify-end px-[var(--space-page)] pb-16 pt-32 md:min-h-[70vh] md:pb-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Staff assessment</p>
          <h2 className="font-display mt-4 max-w-3xl text-4xl text-balance md:text-5xl">{hero.headline}</h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">{hero.subline}</p>
        </div>
      </div>
    </AssessmentSection>
  )
}