import type { FunnelPath } from '../../config/site'

type PathPillarProps = {
  path: FunnelPath
  index: number
}

export function PathPillar({ path, index }: PathPillarProps) {
  return (
    <a
      href={path.href}
      className="group relative flex min-h-[min(52vh,28rem)] flex-col justify-between border border-line bg-paper p-6 transition-colors hover:bg-ink hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      style={{ minHeight: 'min(52vh, 28rem)' }}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="font-mono text-xs tracking-widest uppercase opacity-60">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="font-mono text-[10px] tracking-tight opacity-50 group-hover:opacity-80">
          &lt;gentech:ready/&gt;
        </span>
      </div>
      <div>
        <h3 className="font-display text-3xl leading-tight md:text-4xl">{path.title}</h3>
        <p className="mt-3 max-w-xs text-sm leading-relaxed opacity-80">{path.plainEnglish}</p>
      </div>
      <span className="font-mono text-xs tracking-wide underline decoration-1 underline-offset-4">
        {path.ctaLabel}
      </span>
    </a>
  )
}