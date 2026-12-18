/**
 * Optional analytics: loads only when VITE_PLAUSIBLE_DOMAIN or VITE_GA_MEASUREMENT_ID is set.
 * Postcard events: page_view and form_submit with src, batch, and formType props.
 */

type EventProps = Record<string, string | undefined>

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string> }) => void
    gtag?: (...args: unknown[]) => void
  }
}

let analyticsBootstrapped = false

export function initAnalytics(): void {
  if (analyticsBootstrapped || typeof document === 'undefined') return
  analyticsBootstrapped = true

  const plausibleDomain = import.meta.env.VITE_PLAUSIBLE_DOMAIN?.trim()
  if (plausibleDomain) {
    const script = document.createElement('script')
    script.defer = true
    script.dataset.domain = plausibleDomain
    script.src = 'https://plausible.io/js/script.tagged-events.js'
    document.head.appendChild(script)
  }

  const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim()
  if (gaId) {
    const loader = document.createElement('script')
    loader.async = true
    loader.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`
    document.head.appendChild(loader)

    const inline = document.createElement('script')
    inline.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId.replace(/'/g, "\\'")}');`
    document.head.appendChild(inline)
  }
}

export function trackEvent(name: string, props?: EventProps): void {
  if (typeof window === 'undefined') return

  const stringProps: Record<string, string> = {}
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      stringProps[key] = value ?? ''
    }
  }

  if (window.plausible) {
    window.plausible(name, { props: stringProps })
  }

  if (window.gtag) {
    window.gtag('event', name, stringProps)
  }
}