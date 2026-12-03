import { community } from '../../config/site'

export function CommunitySection() {
  return (
    <section
      id="community"
      className="scroll-mt-28 py-12 md:py-20"
      aria-labelledby="community-heading"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Room</p>
      <h2 id="community-heading" className="font-display mt-1.5 text-3xl md:mt-2 md:text-4xl">
        {community.headline}
      </h2>
      <p className="mt-4 max-w-xl text-muted">{community.body}</p>
      <ul className="mt-6 list-disc space-y-2 pl-5 text-sm text-muted md:mt-8">
        {community.perks.map((perk) => (
          <li key={perk}>{perk}</li>
        ))}
      </ul>
      <button
        type="button"
        disabled
        aria-disabled="true"
        className="mt-6 inline-flex min-h-11 cursor-not-allowed items-center border border-line px-6 py-3 font-mono text-xs uppercase tracking-widest opacity-60 md:mt-10"
      >
        {community.joinCta.label}
      </button>
    </section>
  )
}