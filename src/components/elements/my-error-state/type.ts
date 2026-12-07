import type { StyleProp, ViewStyle } from 'react-native'

import type { ContainerStyleProps } from '@/types/styles'

export interface MyErrorStateProps extends ContainerStyleProps {
  title?: string
  message: string
  /** @default t('common.retry') */
  retryLabel?: string
  onRetry: () => void
  style?: StyleProp<ViewStyle>
}
