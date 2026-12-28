// Learn more https://docs.expo.dev/router/reference/static-rendering/#root-html
import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html'

import {
  markReplaceableHeadTags,
  omitOverriddenHeadTags,
} from '@/components/ui/site-seo/merge-head-tags'
import { getSiteHeadTags } from '@/components/ui/site-seo/site-head-tags'
import { i18n } from '@/i18n'
import seoConfig from '@root/seo.config.json'

type RootProps = {
  children: React.ReactNode
  /** Path of the exported page, given by Expo Router. */
  pathname?: string
}

/** Expo Router ignores `generateMetadata()` in `+not-found.tsx`, so its static tags live here.
 *  `data-rh`: the screen's `<PageHead>` replaces them after hydration. */
function getNotFoundHeadTags() {
  return (
    <>
      <title>{i18n.t('notFound.title')}</title>
      <meta name="robots" content="noindex" data-rh="true" />
    </>
  )
}

// This file is web-only and used to configure the root HTML for every web page
// during static rendering. Only runs in Node.js during export — no DOM/browser APIs.
//
// `lang` is set here (single source, from `seo.config.json`) instead of via <Head> in
// site-seo.tsx, because spreading helmet's `htmlAttributes` on top of a static
// `lang="en"` produced a duplicate `lang` attribute in the exported HTML instead of
// replacing it. See `.docs/seo-standard.md`.
export default function Root({ children, pathname }: RootProps) {
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } = useServerDocumentContext()
  const routeHeadTags = pathname?.endsWith('/+not-found') ? getNotFoundHeadTags() : headNodes

  return (
    <html lang={seoConfig.lang || 'en'} {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />

        <ScrollViewStyleReset />
        {/* Below 320px, keep layout at that width and let the page scroll horizontally
            instead of squeezing content — overrides ScrollViewStyleReset's `body{overflow:hidden}`
            for the x-axis only; y-axis stays hidden since RN owns vertical scroll. */}
        <style
          dangerouslySetInnerHTML={{ __html: `body{overflow-x:auto}#root{min-width:320px}` }}
        />

        {/* Site-wide SEO defaults; a route's `generateMetadata()` (in `headNodes`) wins. */}
        {omitOverriddenHeadTags(getSiteHeadTags(), routeHeadTags)}
        {routeHeadTags === headNodes ? null : routeHeadTags}
        {markReplaceableHeadTags(headNodes)}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  )
}
