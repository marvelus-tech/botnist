import { Link } from 'react-router-dom'
import { businessAssessmentOfferName, primaryCta, staffAssessmentBookHref } from '../../config/site'

export function FieldNoteArticleCta() {
  return (
    <section className="mt-16 border-t border-line pt-12" aria-labelledby="field-note-cta-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Next step</p>
      <h2 id="field-note-cta-heading" className="font-display mt-3 text-3xl text-balance">
        Put evidence before your next automation bet
      </h2>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        Start with the {businessAssessmentOfferName} when you need hours and dollars on paper, or book a short chat if you
        are scoping order entry, ERP intake, or build work.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          to={staffAssessmentBookHref}
          className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
        >
          {businessAssessmentOfferName}
        </Link>
        <Link to={primaryCta.href} className="pixel-border btn-secondary">
          {primaryCta.label}
        </Link>
      </div>
    </section>
  )
}