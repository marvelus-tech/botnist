import { staffAssessmentPage } from '../../config/site'
import { HalftoneOrb } from '../brand/HalftoneOrb'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentSplitFeatures() {
  const { splitFeatures, visual, hero } = staffAssessmentPage

  return (
    <AssessmentSection id={splitFeatures.id} className="scroll-mt-28">
      <div className="grid gap-16 lg:grid-cols-2 lg:items-start">
        <div className="space-y-12">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">How it works</p>
            <h2 className="font-display mt-2 text-3xl text-balance">What happens during the assessment</h2>
          </div>
          <ol className="space-y-10">
            {splitFeatures.items.map((item, index) => (
              <li key={item.title} className="border-l-2 border-ink pl-5">
                <p className="font-mono text-[11px] uppercase tracking-widest text-muted">Step {index + 1}</p>
                <h3 className="font-body mt-2 text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="relative flex flex-col gap-6">
          <div className="flex justify-center py-6">
            <HalftoneOrb diameter={200} fadeBias="wordmark" />
          </div>
          <img
            src={visual.imageSrc}
            alt=""
            role="presentation"
            className="w-full border border-line object-cover shadow-sm"
            width={600}
            height={450}
            loading="lazy"
          />
          <img
            src={hero.imageSrc}
            alt=""
            role="presentation"
            className="ml-auto w-3/4 max-w-sm border border-line object-cover"
            width={480}
            height={270}
            loading="lazy"
          />
        </div>
      </div>
    </AssessmentSection>
  )
}