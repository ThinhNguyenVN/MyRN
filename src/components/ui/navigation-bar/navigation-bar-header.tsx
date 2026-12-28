import React, { memo, useCallback } from 'react'

import { useCanGoBack, useRouter, useSegments } from 'expo-router'
import { useTranslation } from 'react-i18next'

import { unsavedChanges } from '@/hooks/unsaved-changes-registry'

import NavigationBar from './navigation-bar'
import type { NavigationBarHeaderExtraProps, NavigationBarHeaderProps } from './type'

const SEGMENT_TITLE_KEY: Record<string, string> = {
  index: 'tabs.home',
  explore: 'explore',
}

const normalizeTitle = (value: unknown): string => {
  if (Array.isArray(value)) return value.join(' ')
  return typeof value === 'string' ? value : ''
}

/** True when THIS stack has a screen under the current one (ignore parent tab history). */
function canPopWithinStack(navigation?: NavigationBarHeaderProps['navigation']): boolean {
  const state = navigation?.getState?.()
  if (state && typeof state.index === 'number') {
    return state.index > 0
  }
  return false
}

const NavigationBarHeader: React.FC<NavigationBarHeaderProps & NavigationBarHeaderExtraProps> = ({
  navigation,
  options,
  hideBackButton = false,
  fallbackBackHref,
}) => {
  const { t } = useTranslation()
  const router = useRouter()
  const routerCanGoBack = useCanGoBack()
  const segments = useSegments()
  const currentSegment = segments[1]
  const defaultTitleKey =
    typeof currentSegment === 'string' ? (SEGMENT_TITLE_KEY[currentSegment] ?? '') : ''
  const translatedTitle = defaultTitleKey ? normalizeTitle(t(defaultTitleKey)) : ''
  const title = options?.title ?? translatedTitle

  const stackCanGoBack = canPopWithinStack(navigation)
  const canGoBackForSlots = stackCanGoBack || Boolean(fallbackBackHref) || routerCanGoBack

  const handleBack = useCallback(() => {
    // 1) Pop within this nested stack (list → create/edit).
    if (stackCanGoBack && navigation) {
      navigation.goBack()
      return
    }
    // 2) Follow session history (Home → create, Menu → list, …) — matches browser back.
    if (router.canGoBack()) {
      router.back()
      return
    }
    // 3) Direct entry / refresh — fall back to the feature list or hub route. This navigate keeps
    // the current screen mounted (no `beforeRemove`), so ask about unsaved changes first.
    if (fallbackBackHref) {
      void unsavedChanges.confirmLeave().then((confirmed) => {
        if (confirmed) router.navigate(fallbackBackHref)
      })
    }
  }, [fallbackBackHref, navigation, router, stackCanGoBack])

  const left = options?.headerLeft?.({ canGoBack: canGoBackForSlots })
  const right = options?.headerRight?.({ canGoBack: canGoBackForSlots })
  const showBack = !left && !hideBackButton && canGoBackForSlots

  return (
    <NavigationBar
      title={title}
      left={left}
      showBack={showBack}
      onBackPress={showBack ? handleBack : undefined}
      right={right}
    />
  )
}

export default memo(NavigationBarHeader)
