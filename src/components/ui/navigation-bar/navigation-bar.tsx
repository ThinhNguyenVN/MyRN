import React, { memo, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LayoutChangeEvent, View } from 'react-native'

import MyButton from '@/components/elements/my-button'
import MyText from '@/components/elements/my-text'
import MyView from '@/components/elements/my-view'

import type { NavigationBarProps } from './type'
import { generateStyles } from './styles'
import { useThemedStyles } from '@/theme/theme-context'

/** Room (incl. bar padding) under which the title moves from bar-centered to slot-centered. */
const CENTERED_TITLE_MIN_WIDTH = 190

const NavigationBar: React.FC<NavigationBarProps> = ({
  title,
  onBackPress,
  left,
  right,
  showBack = false,
}) => {
  const { t } = useTranslation()
  const styles = useThemedStyles(generateStyles)

  const [barWidth, setBarWidth] = useState(0)
  const [leftWidth, setLeftWidth] = useState(0)
  const [rightWidth, setRightWidth] = useState(0)

  const onBarLayout = useCallback((e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width)
  }, [])
  const onLeftLayout = useCallback((e: LayoutChangeEvent) => {
    setLeftWidth(e.nativeEvent.layout.width)
  }, [])
  const onRightLayout = useCallback((e: LayoutChangeEvent) => {
    setRightWidth(e.nativeEvent.layout.width)
  }, [])

  const shouldShowBack = !left && showBack && onBackPress

  /**
   * Centered on the bar (both sides inset by the widest slot) while that leaves room for a normal
   * title; otherwise centered between the slots, so several right buttons never cover it.
   */
  const widestSlot = Math.max(leftWidth, rightWidth)
  const isBarCentered = barWidth === 0 || barWidth - widestSlot * 2 >= CENTERED_TITLE_MIN_WIDTH

  /**
   * When a slot grows huge (e.g. expanded search) its box collapses to zero width;
   * native clips it but web keeps painting it over the input — hide instead.
   */
  const MIN_TITLE_SPACE = 80
  const hasTitleRoom = barWidth === 0 || leftWidth + rightWidth + MIN_TITLE_SPACE <= barWidth

  return (
    <MyView style={styles.bar} onLayout={onBarLayout}>
      <MyView style={styles.left} onLayout={onLeftLayout}>
        {left ??
          (shouldShowBack ? (
            <MyButton.Icon
              icon="arrow-back"
              type="secondary"
              size="small"
              onPress={onBackPress}
              accessibilityLabel={t('common.back')}
            />
          ) : null)}
      </MyView>
      {/* Invisible spacer: gives the bar its height. */}
      <View
        style={styles.contentHeight}
        pointerEvents="none"
        aria-hidden
        importantForAccessibility="no-hide-descendants"
      >
        <MyButton.Icon icon="arrow-back" type="secondary" size="small" onPress={onBackPress} />
      </View>
      <MyView style={styles.center}>
        <MyView
          style={[
            styles.titleBox,
            {
              paddingRight: isBarCentered ? widestSlot : rightWidth,
              paddingLeft: isBarCentered ? widestSlot : leftWidth,
            },
          ]}
        >
          {!!title && hasTitleRoom ? (
            <MyText typography="subtitle" style={styles.title} numberOfLines={1}>
              {title}
            </MyText>
          ) : null}
        </MyView>
      </MyView>
      <MyView style={styles.right} onLayout={onRightLayout}>
        {right ?? null}
      </MyView>
    </MyView>
  )
}

export default memo(NavigationBar)
