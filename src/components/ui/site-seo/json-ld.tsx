import { memo } from 'react'

import type { JsonLdProps } from './type'

// Native: structured data only exists on web (`json-ld.web.tsx`).
const JsonLdInner = (_props: JsonLdProps) => null

export const JsonLd = memo(JsonLdInner)
