import { GrokBotAnimated, type GrokBotDiscPalette } from '../brand/GrokBotAnimated'
import {
  homeStatement,
  type HomeStatementBotColor,
  type HomeStatementBotFacing,
} from '../../config/site'

const PALETTE_BY_COLOR: Record<HomeStatementBotColor, GrokBotDiscPalette> = {
  orange: 'orange',
  green: 'green',
  blue: 'blue',
}

function InlineBotChip({
  color,
  facing = 'left',
}: {
  color: HomeStatementBotColor
  facing?: HomeStatementBotFacing
}) {
  return (
    <span
      aria-hidden
      className="mx-1 inline-block h-[0.85em] w-[0.85em] align-middle"
    >
      <GrokBotAnimated
        className="h-full w-full"
        discPalette={PALETTE_BY_COLOR[color]}
        facing={facing}
        animate
        interactive={false}
      />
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
            return (
              <InlineBotChip
                key={`bot-${index}`}
                color={segment.color}
                facing={segment.facing}
              />
            )
          }
          return <span key={`text-${index}`}>{segment.value}</span>
        })}
      </p>
    </section>
  )
}