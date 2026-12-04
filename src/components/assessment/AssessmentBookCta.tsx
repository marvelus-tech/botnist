import { Link } from 'react-router-dom'
import { staffAssessmentPage } from '../../config/site'

type AssessmentBookCtaProps = {
  className?: string
}

export function AssessmentBookCta({ className = '' }: AssessmentBookCtaProps) {
  const { bookCta } = staffAssessmentPage
  return (
    <Link
      to={bookCta.href}
      className={`pixel-border inline-flex min-h-11 items-center justify-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper ${className}`.trim()}
    >
      {bookCta.label}
    </Link>
  )
}