import { Dimensions, Platform, type ModalProps } from 'react-native'

export const BREAKPOINT_DESKTOP = 768

/** Min width to show playground sidebar (tablet / iPad and up). */
export const BREAKPOINT_SIDEBAR = 600

/** Web private sidebar auto-collapses below this width (still ≥ desktop). */
export const BREAKPOINT_SIDEBAR_COMPACT = 1200

export const isMobileSize = Dimensions.get('window').width < BREAKPOINT_DESKTOP

export const NAVIGATION_BAR_HEIGHT = 70
/** Private mobile tab bar content height (icon + label + active pill), excluding home indicator. */
export const TAB_BAR_HEIGHT = 70

/** `paddingBottom` for private tab bar: safe-area when present, else theme `x4` (16). */
export function getTabBarBottomPad(safeBottomInset: number, fallback = 16): number {
  return safeBottomInset > 0 ? fallback + 6 : fallback
}

export function getPrivateTabBarHeight(safeBottomInset: number, fallback = 16): number {
  return TAB_BAR_HEIGHT + getTabBarBottomPad(safeBottomInset, fallback)
}

export const MAX_INPUT_WIDTH = 500
export const MODAL_MAX_WIDTH = 500

/** Desktop form column + sticky footer inner — keep cards and footer actions on the same edge. */
export const FORM_PAGE_MAX_WIDTH = 1280

/** Centered MyChat column on large web windows. */
export const MAX_CHAT_WIDTH = 900

export const isIos = Platform.OS === 'ios'
export const isAndroid = Platform.OS === 'android'
export const isWeb = Platform.OS === 'web'

/**
 * Pass to every React Native `Modal`. Its iOS default is portrait only: in an app locked to
 * landscape (a tablet build) no orientation is shared and the release app crashes when it opens.
 */
export const MODAL_ORIENTATIONS: ModalProps['supportedOrientations'] = [
  'portrait',
  'landscape-left',
  'landscape-right',
]
