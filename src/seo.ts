import type { RouteLocationNormalizedLoaded } from 'vue-router'

// Capture the homepage metadata before navigation changes it.
const DEFAULT_TITLE = document.title
const DEFAULT_DESCRIPTION = document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? ''
const SITE_URL = 'https://www.bluegembot.com'

type SeoRouteMeta = {
  title?: string
  description?: string
  canonical?: string
}

const ensureMetaTag = (selector: string, attributes: Record<string, string>) => {
  let element = document.head.querySelector(selector) as HTMLMetaElement | null

  if (!element) {
    element = document.createElement('meta')
    document.head.appendChild(element)
  }

  Object.entries(attributes).forEach(([key, value]) => {
    element!.setAttribute(key, value)
  })
}

const ensureLinkTag = (selector: string, attributes: Record<string, string>) => {
  let element = document.head.querySelector(selector) as HTMLLinkElement | null

  if (!element) {
    element = document.createElement('link')
    document.head.appendChild(element)
  }

  Object.entries(attributes).forEach(([key, value]) => {
    element!.setAttribute(key, value)
  })
}

export const applyRouteSeo = (route: RouteLocationNormalizedLoaded) => {
  const meta = route.meta as SeoRouteMeta
  const title = meta.title ?? DEFAULT_TITLE
  const description = meta.description ?? DEFAULT_DESCRIPTION
  const canonical = meta.canonical ?? `${SITE_URL}${route.path}`

  document.title = title

  ensureMetaTag('meta[name="description"]', { name: 'description', content: description })
  ensureMetaTag('meta[property="og:title"]', { property: 'og:title', content: title })
  ensureMetaTag('meta[property="og:description"]', { property: 'og:description', content: description })
  ensureMetaTag('meta[property="og:url"]', { property: 'og:url', content: canonical })
  ensureMetaTag('meta[name="twitter:title"]', { name: 'twitter:title', content: title })
  ensureMetaTag('meta[name="twitter:description"]', { name: 'twitter:description', content: description })
  ensureLinkTag('link[rel="canonical"]', { rel: 'canonical', href: canonical })
}
