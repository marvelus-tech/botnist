import { Link } from 'react-router-dom'
import { honestProofTeaser } from '../../config/site'

export function HonestProofTeaserSection() {
  return (
    <section className="border-y border-line py-16 md:py-20" aria-labelledby="proof-teaser-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{honestProofTeaser.eyebrow}</p>
      <h2 id="proof-teaser-heading" className="font-display mt-2 text-3xl md:text-4xl">
        {honestProofTeaser.headline}
      </h2>
      <p className="mt-4 max-w-xl text-muted">{honestProofTeaser.body}</p>
      <Link
        to={honestProofTeaser.href}
        className="mt-6 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
      >
        {honestProofTeaser.linkLabel}
      </Link>
    </section>
  )
}