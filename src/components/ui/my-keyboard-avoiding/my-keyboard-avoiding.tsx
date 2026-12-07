import React, { forwardRef } from 'react'
import { Platform, ScrollView } from 'react-native'
import {
  KeyboardAwareScrollView,
  KeyboardAwareScrollViewRef,
  KeyboardToolbar,
} from 'react-native-keyboard-controller'

import { useTheme } from '@/theme/theme-context'

import type { MyKeyboardAvoidingScrollViewProps, MyKeyboardAvoidingScrollViewRef } from './types'

/**
 * Gap kept between the focused input and the keyboard. The keyboard toolbar (~44pt) sits inside
 * this gap, so it must also fit the submit button under the last field (~48pt + spacing).
 */
const KEYBOARD_BOTTOM_OFFSET = 150

function Toolbar() {
  const { insets } = useTheme()

  if (Platform.OS === 'web') {
    return null
  }

  return (
    <KeyboardToolbar
      insets={{
        left: insets.left ?? 0,
        right: insets.right ?? 0,
      }}
    />
  )
}

const MyKeyboardAvoidingScrollView = forwardRef<
  MyKeyboardAvoidingScrollViewRef,
  MyKeyboardAvoidingScrollViewProps
>(function MyKeyboardAvoidingScrollView({ showToolbar = false, ...rest }, ref) {
  if (Platform.OS === 'web') {
    return <ScrollView ref={ref as React.RefObject<ScrollView>} {...rest} />
  }

  return (
    <>
      <KeyboardAwareScrollView
        ref={ref as React.RefObject<KeyboardAwareScrollViewRef>}
        keyboardShouldPersistTaps="always"
        bottomOffset={KEYBOARD_BOTTOM_OFFSET}
        {...rest}
      />
      {showToolbar ? <Toolbar /> : null}
    </>
  )
})

export const MyKeyboardAvoiding = {
  ScrollView: MyKeyboardAvoidingScrollView,
  Toolbar,
}
