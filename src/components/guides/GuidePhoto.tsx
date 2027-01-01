export type GuidePhotoProps = {
  src: string
  alt: string
  /** Short label from existing page copy; not new marketing prose. */
  caption?: string
  /** Hero loads eager; inline images lazy-load. */
  priority?: boolean
  /** Focal point for object-cover crops (e.g. `50% 40%`). */
  objectPosition?: string
  aspectClassName?: string
}

/** Short glimpse: 2:1 mobile, 3:1 desktop; full column width, never full-bleed. */
const defaultAspect = 'aspect-[2/1] md:aspect-[3/1]'

/** Column-width guide photo with card-consistent radius (no full-bleed). */
export function GuidePhoto({
  src,
  alt,
  caption,
  priority = false,
  objectPosition = '50% 50%',
  aspectClassName,
}: GuidePhotoProps) {
  const aspect = aspectClassName ?? defaultAspect

  return (
    <figure className="w-full">
      <div className={`relative w-full overflow-hidden rounded-[1.25rem] ${aspect}`}>
        <img
          src={src}
          alt={alt}
          width={1280}
          height={427}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition }}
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