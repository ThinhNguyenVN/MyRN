import React, { memo, useCallback, useEffect } from 'react'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'

import MyPressable from '@/components/elements/my-pressable'
import MyText from '@/components/elements/my-text'
import MyView from '@/components/elements/my-view'
import { useThemedStyles } from '@/theme/theme-context'

import { THUMB_TRAVEL, generateStyles } from './styles'
import type { MySwitchProps } from './type'

const MySwitch: React.FC<MySwitchProps> = ({
  value = false,
  onValueChange,
  disabled = false,
  label,
  accessibilityLabel,
  isLeftLabel = true,
  stacked = false,
  labelStyle,
  style,
}) => {
  const styles = useThemedStyles(generateStyles)
  const thumbOffset = useSharedValue(value ? 1 : 0)

  useEffect(() => {
    thumbOffset.value = withTiming(value ? 1 : 0, { duration: 200 })
  }, [value, thumbOffset])

  const handlePress = useCallback(() => {
    if (disabled) return
    onValueChange?.(!value)
  }, [disabled, value, onValueChange])

  const thumbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbOffset.value * THUMB_TRAVEL }],
  }))

  const trackStyle = [styles.track, value && styles.trackOn, disabled && styles.trackDisabled]

  const labelNode = !!label ? <MyText style={labelStyle}>{label}</MyText> : null
  const showLabelBeforeTrack = stacked || isLeftLabel

  return (
    <MyPressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      aria-checked={value}
      accessibilityState={{ checked: value, disabled }}
      style={[stacked ? styles.stacked : styles.row, style]}
      animatedType="opacity"
    >
      {showLabelBeforeTrack ? labelNode : null}
      {/* Not flattened: toggling `disabled` while the Reanimated thumb is mounted crashed Android
          Fabric ("addViewAt: … child already has a parent"), e.g. tapping Create on an inbound
          order with the "Approve now" switch. */}
      <MyView style={trackStyle} collapsable={false}>
        <Animated.View style={[styles.thumb, thumbAnimatedStyle]} collapsable={false} />
      </MyView>
      {!stacked && !isLeftLabel ? labelNode : null}
    </MyPressable>
  )
}

MySwitch.displayName = 'MySwitch'

export default memo(MySwitch)
