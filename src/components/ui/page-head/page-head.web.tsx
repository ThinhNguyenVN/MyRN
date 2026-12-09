import Head from 'expo-router/head'
import { memo } from 'react'

import type { PageHeadProps } from './type'

const PageHeadInner: React.FC<PageHeadProps> = ({ children }) => <Head>{children}</Head>

export const PageHead = memo(PageHeadInner)
