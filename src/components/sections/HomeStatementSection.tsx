import { GrokBotAnimated } from '../brand/GrokBotAnimated'
import { homeStatement } from '../../config/site'

function InlineBotChip() {
  return (
    <span
      aria-hidden
      className="mx-1.5 inline-block align-middle rounded-md bg-[color-mix(in_srgb,var(--color-muted)_12%,var(--color-paper))] px-1.5 py-0.5 opacity-90 saturate-[0.72] contrast-[0.95]"
    >
      <span className="inline-flex h-[0.85em] w-[0.85em] items-center justify-center">
        <GrokBotAnimated className="h-full w-full" animate interactive={false} />
      </span>
    </span>
  )
}

export function HomeStatementSection() {
  return (
    <section className="py-16 md:py-20" aria-labelledby="home-statement-heading">
      <p
        id="home-statement-heading"
        className="font-display text-center text-balance text-[clamp(1.75rem,4.2vw,3.25rem)] leading-[1.15] text-ink"
      >
        {homeStatement.segments.map((segment, index) => {
          if (segment.type === 'bot') {
            return <InlineBotChip key={`bot-${index}`} />
          }
          return <span key={`text-${index}`}>{segment.value}</span>
        })}
      </p>
    </section>
  )
}