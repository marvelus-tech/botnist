import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentVisual() {
  const { visual } = staffAssessmentPage
  return (
    <AssessmentSection>
      <figure className="mx-auto max-w-4xl">
        <img
          src={visual.imageSrc}
          alt={visual.imageAlt}
          className="w-full border border-line object-cover"
          width={1200}
          height={900}
          loading="lazy"
        />
        <figcaption className="mt-4 text-center font-mono text-[11px] uppercase tracking-widest text-muted">
          {visual.caption}
        </figcaption>
      </figure>
    </AssessmentSection>
  )
}