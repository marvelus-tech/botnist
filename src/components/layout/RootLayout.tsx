import { AnimatePresence, motion } from 'framer-motion'
import { useLayoutEffect } from 'react'
import {
  ScrollRestoration,
  useLocation,
  useOutlet,
} from 'react-router-dom'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

function scrollToTopInstant() {
  const el = document.scrollingElement ?? document.documentElement
  try {
    el.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  } catch {
    el.scrollTop = 0
  }
}

export function RootLayout() {
  const location = useLocation()
  const outlet = useOutlet()
  const reduced = usePrefersReducedMotion()

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual'
    }
  }, [])

  useLayoutEffect(() => {
    scrollToTopInstant()
  }, [location.pathname])

  useLayoutEffect(() => {
    const enableSmoothAnchors =
      location.pathname === '/' && !reduced
    document.documentElement.classList.toggle(
      'scroll-smooth-anchors',
      enableSmoothAnchors,
    )
  }, [location.pathname, reduced])

  if (reduced) {
    return (
      <>
        <ScrollRestoration />
        {outlet}
      </>
    )
  }

  return (
    <>
      <ScrollRestoration />
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
          }}
          exit={{
            opacity: 0,
            transition: { duration: 0.18 },
          }}
        >
          {outlet}
        </motion.div>
      </AnimatePresence>
    </>
  )
}