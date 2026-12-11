import { industries } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentIndustryFit() {
  return (
    <AssessmentSection ariaLabelledby="assessment-industries-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{industries.eyebrow}</p>
      <h2 id="assessment-industries-heading" className="font-display mt-2 text-3xl md:text-4xl">
        {industries.headline}
      </h2>
      <ul className="mt-8 columns-1 gap-8 text-muted sm:columns-2">
        {industries.items.map((item) => (
          <li key={item.id} className="mb-4 break-inside-avoid leading-relaxed">
            <span className="font-semibold text-ink">{item.title}.</span> {item.hook}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted">
        {industries.other.title} {industries.other.hook}
      </p>
    </AssessmentSection>
  )
}