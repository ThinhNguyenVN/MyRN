import { StyleSheet } from 'react-native'

import type { ThemeType } from '@/theme/theme-context'

export function generateStyles(theme: ThemeType) {
  const { getSpacing } = theme
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      flexWrap: 'nowrap',
      gap: getSpacing('x2'),
      marginTop: getSpacing('x2'),
    },
  })
}
