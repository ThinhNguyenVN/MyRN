import React from 'react'

import seoConfig from '@root/seo.config.json'

import type { SeoConfig } from './type'

const config = seoConfig as SeoConfig

/** `react-helmet-async` owns tags with this attribute: on web it swaps the static ones for the
 *  tags `<Head>` renders after hydration, instead of adding a second copy. */
const HELMET_OWNED = { 'data-rh': 'true' }

function absoluteUrl(path: string): string {
  if (!config.siteUrl) return path
  if (/^https?:\/\//.test(path)) return path
  return `${config.siteUrl.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`
}

const organizationJsonLd = config.organization.enabled
  ? JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: config.organization.name,
      url: config.siteUrl || undefined,
      telephone: config.organization.phone || undefined,
      email: config.organization.email || undefined,
      address: config.organization.address
        ? { '@type': 'PostalAddress', streetAddress: config.organization.address }
        : undefined,
    })
  : null

function named(name: string, content: string) {
  return content ? (
    <meta key={`name:${name}`} name={name} content={content} {...HELMET_OWNED} />
  ) : null
}

function property(key: string, content: string) {
  return content ? (
    <meta key={`property:${key}`} property={key} content={content} {...HELMET_OWNED} />
  ) : null
}

/**
 * Site-wide default `<head>` tags from `seo.config.json` (empty when SEO is disabled).
 * Rendered twice on purpose: by `+html.tsx` into the static HTML, and by `SiteSeo` through
 * `<Head>` after hydration, so client-side navigation goes back to the defaults.
 */
export function getSiteHeadTags(): React.ReactElement[] {
  if (!config.enabled) return []

  const { defaultTitle, defaultDescription, siteUrl, ogImagePath } = config
  const imageUrl = ogImagePath ? absoluteUrl(ogImagePath) : ''

  return [
    defaultTitle ? <title key="title">{defaultTitle}</title> : null,
    named('description', defaultDescription),
    named('keywords', config.defaultKeywords.join(', ')),
    named('theme-color', config.themeColor),
    siteUrl ? <link key="link:canonical" rel="canonical" href={siteUrl} {...HELMET_OWNED} /> : null,
    property('og:type', 'website'),
    property('og:locale', config.locale),
    property('og:title', defaultTitle),
    property('og:description', defaultDescription),
    property('og:url', siteUrl),
    property('og:image', imageUrl),
    named('twitter:card', config.twitterCard),
    named('twitter:title', defaultTitle),
    named('twitter:description', defaultDescription),
    named('twitter:image', imageUrl),
    config.indexable ? null : named('robots', 'noindex, nofollow'),
    organizationJsonLd ? (
      <script key="json-ld:organization" type="application/ld+json" {...HELMET_OWNED}>
        {organizationJsonLd}
      </script>
    ) : null,
  ].filter((tag): tag is React.ReactElement<any> => tag !== null)
}
