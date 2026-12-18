import { Link } from 'react-router-dom'
import { industries } from '../../config/site'

export function IndustryGridSection() {
  const { other } = industries

  return (
    <section id="industries" className="scroll-mt-28 py-16 md:py-20" aria-labelledby="industries-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{industries.eyebrow}</p>
      <h2 id="industries-heading" className="font-display mt-2 text-4xl">
        {industries.headline}
      </h2>
      <p className="mt-4 max-w-2xl text-muted">
        When customer PO PDFs drive the hours, many teams start with the{' '}
        <Link to="/order-entry" className="underline decoration-1 underline-offset-4 hover:text-ink">
          order entry hub
        </Link>{' '}
        before they pick an industry path.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="list">
        {industries.items.map((item) => (
          <li key={item.id} role="listitem">
            <article className="flex h-full flex-col border border-line p-5">
              <h3 className="font-body text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm text-muted">{item.hook}</p>
              {item.href ? (
                <Link
                  to={item.href}
                  className="mt-4 inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest text-ink underline decoration-1 underline-offset-4"
                >
                  {item.linkLabel ?? 'Learn more'}
                </Link>
              ) : null}
            </article>
          </li>
        ))}
        <li role="listitem" className="sm:col-span-2 lg:col-span-1">
          <article className="flex h-full flex-col border border-ink bg-ink p-5 text-paper">
            <h3 className="font-body text-lg font-semibold">{other.title}</h3>
            <p className="mt-2 flex-1 text-sm opacity-90">{other.hook}</p>
            <Link
              to={other.cta.href}
              className="mt-4 inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest underline decoration-1 underline-offset-4"
            >
              {other.cta.label}
            </Link>
          </article>
        </li>
      </ul>
    </section>
  )
}