import { memo } from 'react'

// Native: SEO tags only exist on web (`site-seo.web.tsx`). `expo-router/head` throws on iOS
// without the handoff-origin config plugin, so native renders nothing.
const SiteSeoInner = () => null

export const SiteSeo = memo(SiteSeoInner)
