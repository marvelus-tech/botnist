export type GuidePhotoProps = {
  src: string
  alt: string
  /** Short label from existing page copy; not new marketing prose. */
  caption?: string
  /** Hero loads eager; inline images lazy-load. */
  priority?: boolean
  aspectClassName?: string
}

/** Assets are 16:9; inline slots may use 3:2. object-cover avoids letterboxing. */
const defaultHeroAspect = 'aspect-video'
const defaultInlineAspect = 'aspect-[3/2]'

/** Column-width guide photo with card-consistent radius (no full-bleed). */
export function GuidePhoto({
  src,
  alt,
  caption,
  priority = false,
  aspectClassName,
}: GuidePhotoProps) {
  const aspect = aspectClassName ?? (priority ? defaultHeroAspect : defaultInlineAspect)

  return (
    <figure className="w-full">
      <div className={`relative w-full overflow-hidden rounded-[1.25rem] ${aspect}`}>
        <img
          src={src}
          alt={alt}
          width={1280}
          height={720}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      {caption ? (
        <figcaption className="mt-3 inline-flex max-w-full rounded-full border border-line bg-paper px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}