import { useEffect } from 'react'
import { site } from '../config/site'

type PageMetaInput = {
  title: string
  description: string
  path: string
  ogImage?: string
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attr}="${key}"]`
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export function usePageMeta({ title, description, path, ogImage }: PageMetaInput) {
  useEffect(() => {
    const pageUrl = `${site.canonicalUrl}${path === '/' ? '' : path}`
    const imagePath = ogImage ?? site.ogImage
    document.title = title
    upsertMeta('name', 'description', description)
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:url', pageUrl)
    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:image', `${site.canonicalUrl}${imagePath}`)
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', `${site.canonicalUrl}${imagePath}`)
    upsertCanonical(pageUrl)
  }, [title, description, path, ogImage])
}