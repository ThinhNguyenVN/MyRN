import { memo } from 'react'

import type { PageHeadProps } from './type'

// Native: <head> tags only exist on web (`page-head.web.tsx`). `expo-router/head` throws on
// iOS without the handoff-origin config plugin, so native renders nothing.
const PageHeadInner: React.FC<PageHeadProps> = () => null

export const PageHead = memo(PageHeadInner)
