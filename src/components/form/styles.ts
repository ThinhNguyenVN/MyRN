import type { ThemeType } from '@/theme/theme-context'
import { StyleSheet } from 'react-native'

export const generateStyles = (theme: ThemeType) => {
  const { getSpacing } = theme
  return StyleSheet.create({
    error: {
      justifyContent: 'flex-start',
    },
    titleRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      gap: getSpacing('x1'),
    },
    /** Long hints (e.g. password rules) drop under the title and wrap instead of running off-screen. */
    subTitle: {
      flexShrink: 1,
    },
    field: {
      gap: getSpacing('x2'),
    },
  })
}
