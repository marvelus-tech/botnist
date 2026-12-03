import { projects } from '../../config/site'
import { ExternalLinkIcon } from '../icons/ExternalLinkIcon'
import { StaggerItem, StaggerReveal } from '../motion/StaggerReveal'

export function ProjectsSection() {
  return (
    <section id="projects" className="scroll-mt-28 py-16 md:py-20" aria-labelledby="projects-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Builds</p>
      <h2 id="projects-heading" className="font-display mt-2 text-4xl">
        Projects
      </h2>
      <StaggerReveal className="mt-10 grid gap-6 md:grid-cols-2" role="list">
        {projects.map((project) => (
          <StaggerItem key={project.id} role="listitem">
              <article
                className={`flex h-full flex-col border border-line p-6 ${project.featured ? 'pixel-border bg-ink text-paper' : 'bg-paper'}`}
              >
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[10px] uppercase tracking-widest opacity-70"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="font-display mt-4 text-2xl">{project.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed opacity-85">{project.plainEnglish}</p>
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title} project (opens in new tab)`}
                  className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
                >
                  Open project
                  <ExternalLinkIcon className="shrink-0 opacity-85" />
                </a>
              </article>
          </StaggerItem>
        ))}
      </StaggerReveal>
    </section>
  )
}