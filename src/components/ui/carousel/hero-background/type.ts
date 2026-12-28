import type { ImageProps } from 'expo-image'
import type { StyleProp, ViewStyle } from 'react-native'

export interface HeroBackgroundProps {
  readonly images: readonly ImageProps['source'][]
  readonly currentSlide: number
  readonly style?: StyleProp<ViewStyle>
}
