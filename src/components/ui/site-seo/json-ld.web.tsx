import { memo } from 'react'

import type { JsonLdProps } from './type'

/**
 * Renders one `<script type="application/ld+json">` in the page body, where search engines read
 * it as well as in `<head>`. In place (not through `PageHead`) so the static HTML contains it:
 * since Expo SDK 58, `expo-router/head` only runs after hydration.
 */
function JsonLdInner({ data }: JsonLdProps) {
  // `<` escaped: a string in `data` must not be able to close the script tag.
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

export const JsonLd = memo(JsonLdInner)
