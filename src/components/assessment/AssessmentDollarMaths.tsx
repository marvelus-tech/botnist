import { dollarMaths } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentDollarMaths() {
  const { example } = dollarMaths

  return (
    <AssessmentSection ariaLabelledby="assessment-maths-heading" className="bg-paper/50">
      <div className="mx-auto max-w-3xl">
        <p className="text-center font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{dollarMaths.eyebrow}</p>
        <h2 id="assessment-maths-heading" className="mt-2 text-center font-display text-3xl md:text-4xl">
          {dollarMaths.headline}
        </h2>
        <p className="mt-6 text-center text-lg text-muted">{dollarMaths.formula}</p>
        <div className="mx-auto mt-10 max-w-md border border-line p-6">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{example.label}</p>
          <p className="mt-3 text-center font-display text-2xl">
            {example.timesPerWeek}× / wk · {example.minutes} min
          </p>
          <p className="mt-2 text-center font-mono text-sm text-muted">{example.annualHours} annually</p>
        </div>
        <p className="mt-8 text-center text-sm leading-relaxed text-muted">{dollarMaths.honesty}</p>
        <p className="mt-4 text-center text-sm text-muted">{example.note}</p>
      </div>
    </AssessmentSection>
  )
}