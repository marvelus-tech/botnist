import { homeSnapshot } from '../../config/site'

export function FitSnapshotSection() {
  return (
    <section id="fit" className="scroll-mt-28 border-y border-line py-10 md:py-12" aria-labelledby="fit-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{homeSnapshot.eyebrow}</p>
      <h2 id="fit-heading" className="sr-only">
        Quick fit snapshot
      </h2>
      <ul className="mt-6 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
        {homeSnapshot.stats.map((stat) => (
          <li key={stat.label} className="bg-paper px-4 py-5 text-center md:px-6">
            <p className="font-display text-2xl md:text-3xl">{stat.value}</p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted">{stat.label}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}