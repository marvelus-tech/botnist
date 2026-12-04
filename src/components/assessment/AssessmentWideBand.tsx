import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentWideBand() {
  const { wideBand } = staffAssessmentPage
  return (
    <AssessmentSection fullBleed className="!py-0">
      <div className="relative aspect-[21/9] w-full min-h-[200px] max-h-[480px] overflow-hidden">
        <img
          src={wideBand.imageSrc}
          alt={wideBand.imageAlt}
          className="h-full w-full object-cover"
          width={1920}
          height={720}
          loading="lazy"
        />
      </div>
    </AssessmentSection>
  )
}