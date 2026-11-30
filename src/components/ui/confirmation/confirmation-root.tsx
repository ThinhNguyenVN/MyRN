import React, { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, View } from 'react-native'

import MyAlert from '@/components/elements/my-alert'
import MyTextInput from '@/components/elements/my-text-input'
import type { MyAlertButtonProp } from '@/components/elements/my-alert'
import { useThemedStyles } from '@/theme/theme-context'

import type { ConfirmationOptions, ConfirmationRef } from './type'
import { generateStyles } from './styles'

type Resolver = (value: boolean) => void

const ConfirmationRoot = forwardRef<ConfirmationRef, object>(function ConfirmationRoot(_, ref) {
  const styles = useThemedStyles(generateStyles)
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)
  /**
   * Bumped on every `show`: the Modal is remounted so that on web its portal is appended after any
   * other open Modal (a bottom sheet opened later would otherwise sit on top of the confirmation).
   */
  const [openCount, setOpenCount] = useState(0)
  const [options, setOptions] = useState<ConfirmationOptions | null>(null)
  const resolverRef = useRef<Resolver | null>(null)
  const [inputValue, setInputValue] = useState('')
  const inputRef = useRef('')
  inputRef.current = inputValue

  const resolveOnce = useCallback((value: boolean) => {
    const resolve = resolverRef.current
    resolverRef.current = null
    if (resolve) {
      resolve(value)
    }
  }, [])

  const hide = useCallback(() => {
    setVisible(false)
    resolveOnce(false)
  }, [resolveOnce])

  const show = useCallback((opts: ConfirmationOptions): Promise<boolean> => {
    if (resolverRef.current) {
      return Promise.reject(
        new Error('[Confirmation] Cannot open while another confirmation is active'),
      )
    }
    return new Promise((resolve) => {
      resolverRef.current = resolve
      setInputValue('')
      setOptions(opts)
      setOpenCount((count) => count + 1)
      setVisible(true)
    })
  }, [])

  const lastInput = useCallback(() => inputRef.current.trim(), [])

  useImperativeHandle(ref, () => ({ show, hide, lastInput }), [show, hide, lastInput])

  const handleConfirm = useCallback(() => {
    setVisible(false)
    resolveOnce(true)
  }, [resolveOnce])

  const handleCancel = useCallback(() => {
    setVisible(false)
    resolveOnce(false)
  }, [resolveOnce])

  if (!options) {
    return null
  }

  const {
    confirmText,
    cancelText,
    buttons: customButtons,
    hideClose = true,
    type = 'info',
    input,
    ...alertProps
  } = options

  const resolvedCancelText = cancelText ?? t('common.cancel')
  const confirmType = type === 'error' ? 'tertiary' : 'primary'
  const buttons: MyAlertButtonProp[] = customButtons ?? [
    { text: resolvedCancelText, type: 'light', onPress: handleCancel },
    ...(confirmText
      ? [
          {
            text: confirmText,
            type: confirmType,
            onPress: handleConfirm,
          } satisfies MyAlertButtonProp,
        ]
      : []),
  ]

  return (
    <Modal
      key={openCount}
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleCancel}
    >
      <View style={styles.overlay}>
        <MyAlert
          {...alertProps}
          type={type}
          buttons={buttons}
          onClose={hideClose ? undefined : handleCancel}
          style={styles.centered}
        >
          {input ? (
            <MyTextInput
              value={inputValue}
              onChangeText={setInputValue}
              title={input.title}
              placeholder={input.placeholder}
              maxLength={input.maxLength}
              multiline={input.multiline}
              height={input.multiline ? 80 : undefined}
              autoFocus
            />
          ) : null}
        </MyAlert>
      </View>
    </Modal>
  )
})

export default ConfirmationRoot
