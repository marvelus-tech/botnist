import { AnimatePresence, motion } from 'framer-motion'
import { useLayoutEffect, useRef } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

function scrollToTopInstant() {
  const el = document.scrollingElement ?? document.documentElement
  try {
    el.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  } catch {
    el.scrollTop = 0
  }
}

function scrollToHashTarget(hash: string) {
  const id = decodeURIComponent(hash.replace(/^#/, ''))
  if (!id) return false
  const target = document.getElementById(id)
  if (!target) return false
  target.scrollIntoView({ block: 'start' })
  return true
}

/** True when pathname or search changes (a new SPA "page"). */
function routeKey(pathname: string, search: string) {
  return `${pathname}${search}`
}

export function RootLayout() {
  const location = useLocation()
  const outlet = useOutlet()
  const reduced = usePrefersReducedMotion()
  const routeKeyRef = useRef(routeKey(location.pathname, location.search))
  const skipEnterFadeRef = useRef(true)

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual'
    }
  }, [])

  useLayoutEffect(() => {
    const nextRouteKey = routeKey(location.pathname, location.search)
    const routeChanged = nextRouteKey !== routeKeyRef.current
    routeKeyRef.current = nextRouteKey

    const alignScroll = () => {
      if (location.hash && scrollToHashTarget(location.hash)) {
        return
      }
      if (routeChanged || !location.hash) {
        scrollToTopInstant()
      }
    }

    alignScroll()
    requestAnimationFrame(alignScroll)
  }, [location.pathname, location.search, location.hash])

  useLayoutEffect(() => {
    const enableSmoothAnchors =
      location.pathname === '/' && !reduced
    document.documentElement.classList.toggle(
      'scroll-smooth-anchors',
      enableSmoothAnchors,
    )
  }, [location.pathname, reduced])

  const fadeIn = reduced ? 0.12 : 0.28
  const fadeOut = reduced ? 0.08 : 0.18

  const skipEnterFade = skipEnterFadeRef.current
  if (skipEnterFade) {
    skipEnterFadeRef.current = false
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={skipEnterFade ? false : { opacity: 0 }}
        animate={{
          opacity: 1,
          transition: { duration: fadeIn, ease: [0.22, 1, 0.36, 1] },
        }}
        exit={{
          opacity: 0,
          transition: { duration: fadeOut },
        }}
      >
        {outlet}
      </motion.div>
    </AnimatePresence>
  )
}