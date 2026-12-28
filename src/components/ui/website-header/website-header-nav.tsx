import React, { memo, useCallback } from 'react'
import { useCanGoBack, useRouter } from 'expo-router'

import { unsavedChanges } from '@/hooks/unsaved-changes-registry'

import WebsiteHeader from './website-header'
import type { WebsiteHeaderNavExtraProps, WebsiteHeaderNavProps } from './type'

/** True when THIS stack has a screen under the current one (ignore parent tab history). */
function canPopWithinStack(navigation?: WebsiteHeaderNavProps['navigation']): boolean {
  const state = navigation?.getState?.()
  if (state && typeof state.index === 'number') {
    return state.index > 0
  }
  return false
}

/**
 * Stack `header` adapter for desktop private pages.
 * Renders {@link WebsiteHeader} with title/back from React Navigation options.
 */
const WebsiteHeaderNav: React.FC<WebsiteHeaderNavProps & WebsiteHeaderNavExtraProps> = ({
  navigation,
  options,
  hideBackButton = false,
  fallbackBackHref,
}) => {
  const router = useRouter()
  const routerCanGoBack = useCanGoBack()
  const title = typeof options?.title === 'string' ? options.title : ''
  const stackCanGoBack = canPopWithinStack(navigation)
  const canGoBack = stackCanGoBack || Boolean(fallbackBackHref) || routerCanGoBack
  const showBack = !hideBackButton && canGoBack

  const handleBack = useCallback(() => {
    if (stackCanGoBack && navigation) {
      navigation.goBack()
      return
    }
    if (router.canGoBack()) {
      router.back()
      return
    }
    // Direct entry / refresh: this navigate keeps the current screen mounted (no `beforeRemove`),
    // so ask about unsaved changes first.
    if (fallbackBackHref) {
      void unsavedChanges.confirmLeave().then((confirmed) => {
        if (confirmed) router.navigate(fallbackBackHref)
      })
    }
  }, [fallbackBackHref, navigation, router, stackCanGoBack])

  const right = options?.headerRight?.({ canGoBack })

  return (
    <WebsiteHeader
      title={title}
      showBack={showBack}
      onBackPress={showBack ? handleBack : undefined}
      right={right}
    />
  )
}

export default memo(WebsiteHeaderNav)
