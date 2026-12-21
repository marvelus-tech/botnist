import { staffAssessmentPage } from '../../config/site'
import { AssessmentBookCta } from './AssessmentBookCta'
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
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-[var(--space-page)] pb-12 md:pb-16">
          <div className="mx-auto max-w-[var(--max-content)]">
            <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-end">
              <h1 className="font-display text-[1.8rem] text-balance text-paper md:text-[2.4rem] lg:text-[3rem]">
                {hero.headline}
              </h1>
              <p className="font-body text-base leading-relaxed text-paper/90 md:text-right md:text-lg">
                {hero.aside}
              </p>
            </div>
            <div className="mt-8">
              <AssessmentBookCta className="!bg-paper !text-ink shadow-md" />
            </div>
          </div>
        </div>
      </div>
    </AssessmentSection>
  )
}