import Head from 'expo-router/head'
import { memo } from 'react'

import { getSiteHeadTags } from './site-head-tags'

const siteHeadTags = getSiteHeadTags()

// Site-wide default <head> tags, driven by `seo.config.json` (repo root), kept up to date on the
// client. The static HTML gets the same tags from `src/app/+html.tsx`: since Expo SDK 58,
// `expo-router/head` no longer writes into the exported HTML. See `.docs/seo-standard.md`.
//
// A screen overrides title/description with `<PageHead>` (after hydration) and, when crawlers
// need them, a `generateMetadata()` export in its route file (static HTML).
const SiteSeoInner: React.FC = () => {
  if (siteHeadTags.length === 0) return null
  return <Head>{siteHeadTags}</Head>
}

export const SiteSeo = memo(SiteSeoInner)
