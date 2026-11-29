import { StyleSheet } from 'react-native'

import { CHIP_SMALL_HEIGHT } from '@/components/elements/my-chip/styles'
import type { ThemeType } from '@/theme/theme-context'

export const DEFAULT_ITEM_MAX_LENGTH = 100
/** Approximate glyph width used to grow the in-place edit field with its text. */
export const EDIT_CHAR_WIDTH = 9
export const EDIT_MIN_WIDTH = 40

export function generateStyles(theme: ThemeType) {
  const { getColor, getSpacing, getRadius } = theme
  return StyleSheet.create({
    root: {
      gap: getSpacing('x2'),
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: getSpacing('x2'),
    },
    edit: {
      flexShrink: 0,
      height: CHIP_SMALL_HEIGHT,
      paddingHorizontal: getSpacing('x3'),
      paddingVertical: 0,
      fontSize: 13,
      color: getColor('text/active/primary'),
      borderWidth: 1,
      borderColor: getColor('border/active/primary'),
      borderRadius: getRadius('full'),
      backgroundColor: getColor('fill/background/primary'),
      // Web: the pill border is the focus indicator, no extra outline.
      outlineWidth: 0,
    },
  })
}
