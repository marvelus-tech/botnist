import { funnel } from '../../config/site'
import { StaggerItem, StaggerReveal } from '../motion/StaggerReveal'
import { HalftoneDivider } from '../ui/HalftoneDivider'
import { PathPillar } from '../ui/PathPillar'

export function PathsSection() {
  return (
    <section id="paths" className="scroll-mt-28 py-16" aria-labelledby="paths-heading">
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Funnel</p>
          <h2 id="paths-heading" className="font-display mt-2 text-4xl">
            Four paths
          </h2>
        </div>
        <p className="max-w-md text-sm text-muted">
          Tall editorial panels: pick where you landed from Instagram and go straight out.
        </p>
      </div>
      <HalftoneDivider className="mb-8" />
      <StaggerReveal className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {funnel.paths.map((path, index) => (
          <StaggerItem key={path.id}>
            <PathPillar path={path} index={index} />
          </StaggerItem>
        ))}
      </StaggerReveal>
    </section>
  )
}