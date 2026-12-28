import React, { forwardRef, useCallback, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Platform, ScrollView, type ScrollViewInstance } from 'react-native'
import {
  KeyboardAwareScrollView,
  KeyboardAwareScrollViewRef,
  KeyboardToolbar,
} from 'react-native-keyboard-controller'

import { useTheme } from '@/theme/theme-context'

import type { MyKeyboardAvoidingScrollViewProps, MyKeyboardAvoidingScrollViewRef } from './types'

/**
 * Gap kept between the focused input and the keyboard. The keyboard toolbar (~44pt) sits inside
 * this gap, so it must also fit the submit button under the last field (~48pt + spacing). In a
 * multiline field the gap starts at the caret line, not at the field's bottom edge, so it also has
 * to cover the empty lines below the caret.
 */
const KEYBOARD_BOTTOM_OFFSET = 205
/** Extra scroll room, so the end of the page can clear the toolbar too and not only the keyboard. */
const KEYBOARD_TOOLBAR_SPACE = 56

function Toolbar() {
  const { insets } = useTheme()
  const { t } = useTranslation()

  if (Platform.OS === 'web') {
    return null
  }

  return (
    <KeyboardToolbar
      insets={{
        left: insets.left ?? 0,
        right: insets.right ?? 0,
      }}
    >
      <KeyboardToolbar.Prev />
      <KeyboardToolbar.Next />
      <KeyboardToolbar.Done text={t('common.done')} />
    </KeyboardToolbar>
  )
}

const MyKeyboardAvoidingScrollView = forwardRef<
  MyKeyboardAvoidingScrollViewRef,
  MyKeyboardAvoidingScrollViewProps
>(function MyKeyboardAvoidingScrollView({ showToolbar = false, ...rest }, ref) {
  const nativeRef = useRef<KeyboardAwareScrollViewRef | null>(null)
  const setNativeRef = useCallback(
    (node: KeyboardAwareScrollViewRef | null) => {
      nativeRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  // The first keyboard of a screen can open before the library knows where the field is, and the
  // field then stays hidden until the first key press: check once more when the keyboard is up.
  useEffect(() => {
    if (Platform.OS === 'web') return undefined
    const shown = Keyboard.addListener('keyboardDidShow', () => {
      nativeRef.current?.assureFocusedInputVisible()
    })
    return () => shown.remove()
  }, [])

  if (Platform.OS === 'web') {
    return <ScrollView ref={ref as React.Ref<ScrollViewInstance>} {...rest} />
  }

  return (
    <>
      <KeyboardAwareScrollView
        ref={setNativeRef}
        keyboardShouldPersistTaps="always"
        bottomOffset={KEYBOARD_BOTTOM_OFFSET}
        extraKeyboardSpace={KEYBOARD_TOOLBAR_SPACE}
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
