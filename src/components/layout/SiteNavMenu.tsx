import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { homeSectionNav, primarySiteNav } from '../../config/siteNav'

export type SiteNavMenuTone = 'default' | 'onDark'

type SiteNavMenuProps = {
  tone?: SiteNavMenuTone
  includeHomeSections?: boolean
}

export function SiteNavMenu({ tone = 'default', includeHomeSections = false }: SiteNavMenuProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const onDark = tone === 'onDark'

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (!rootRef.current?.contains(target)) {
        setOpen(false)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [open])

  const buttonClass = onDark
    ? 'border-white/60 text-white hover:border-white focus-visible:outline-white'
    : 'border-line text-ink hover:border-ink focus-visible:outline-ink'

  const panelClass = onDark
    ? 'border-white/30 bg-ink/92 text-white backdrop-blur-sm'
    : 'border-line bg-paper text-ink'

  const linkClass = onDark
    ? 'text-white/90 hover:text-white focus-visible:outline-white'
    : 'text-muted hover:text-ink focus-visible:outline-ink'

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        className={`inline-flex min-h-11 min-w-11 items-center justify-center border font-mono text-xs uppercase tracking-widest transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${buttonClass}`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="sr-only">Menu</span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          aria-hidden="true"
          className="pointer-events-none"
        >
          {open ? (
            <path
              d="M4 4 L14 14 M14 4 L4 14"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          ) : (
            <>
              <path d="M3 5 H15" stroke="currentColor" strokeWidth="1.5" />
              <path d="M3 9 H15" stroke="currentColor" strokeWidth="1.5" />
              <path d="M3 13 H15" stroke="currentColor" strokeWidth="1.5" />
            </>
          )}
        </svg>
      </button>
      {open ? (
        <div
          id={panelId}
          role="menu"
          className={`absolute right-0 top-[calc(100%+0.5rem)] z-30 min-w-[12rem] border p-3 shadow-lg ${panelClass}`}
        >
          <ul className="flex flex-col gap-2 font-mono text-[11px] uppercase tracking-widest">
            {primarySiteNav.map((link) => (
              <li key={link.href} role="none">
                <Link
                  role="menuitem"
                  to={link.href}
                  className={`block py-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${linkClass}`}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {includeHomeSections
              ? homeSectionNav.map((link) => (
                  <li key={link.href} role="none">
                    <a
                      role="menuitem"
                      href={link.href}
                      className={`block py-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${linkClass}`}
                      onClick={() => setOpen(false)}
                    >
                      {link.label}
                    </a>
                  </li>
                ))
              : null}
          </ul>
        </div>
      ) : null}
    </div>
  )
}