import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentSplitFeatures() {
  const { splitFeatures } = staffAssessmentPage

  return (
    <AssessmentSection id={splitFeatures.id} className="scroll-mt-28">
      <div className="mb-16 max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{splitFeatures.eyebrow}</p>
        <h2 className="font-display mt-2 text-3xl text-balance">{splitFeatures.headline}</h2>
      </div>
      <ol className="space-y-16 lg:space-y-20">
        {splitFeatures.items.map((item) => (
          <li key={item.title} className="grid gap-6 border-t border-line pt-10 lg:grid-cols-2 lg:items-start lg:gap-12">
            <div className="border-l-2 border-ink pl-5">
              {item.part ? (
                <p className="font-mono text-[11px] uppercase tracking-widest text-muted">{item.part}</p>
              ) : null}
              <h3 className="font-body mt-2 text-xl font-semibold">{item.title}</h3>
              <img
                src={item.imageSrc}
                alt={item.imageAlt}
                className="mt-4 w-[55%] max-w-[14.4rem] border border-line object-cover object-center shadow-sm lg:hidden"
                width={312}
                height={216}
                loading="lazy"
              />
              <p className="mt-4 leading-relaxed text-muted lg:mt-2">{item.body}</p>
            </div>
            <img
              src={item.imageSrc}
              alt={item.imageAlt}
              className="ml-auto hidden w-[53%] max-w-[14.4rem] border border-line object-cover object-center shadow-sm lg:block"
              width={312}
              height={216}
              loading="lazy"
            />
          </li>
        ))}
      </ol>
    </AssessmentSection>
  )
}