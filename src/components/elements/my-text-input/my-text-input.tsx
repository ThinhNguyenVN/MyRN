import React, { forwardRef, memo, useCallback, useEffect, useMemo, useState } from 'react'
import {
  TouchableOpacity,
  Platform,
  View,
  TextInput,
  type GestureResponderEvent,
  type ViewStyle,
  type TextStyle,
} from 'react-native'
import { useTranslation } from 'react-i18next'

import { isNil } from 'lodash'

import { BottomSheetTextInput } from '@/components/elements/my-bottom-sheet'
import FormFieldError from '@/components/form/form-field-error'
import FormFieldLabel from '@/components/form/form-field-label'
import { useIsMobileSize } from '@/hooks/dimenstions-hooks'
import { useThemedStyles } from '@/theme/theme-context'
import {
  formatDisplayNumber,
  sanitizeDisplayNumberInput,
  type FormatDisplayNumberOptions,
} from '@/utils/format-display-number'
import { getContainerStyle, omitContainerProps, pickContainerProps } from '@/utils/styles'

import MyChip from '../my-chip'
import MyText from '../my-text'
import MyView from '../my-view'

import { generateStyles } from './styles'
import type {
  AmountSuggestionChipProps,
  MyTextInputProps,
  MyTextInputRef,
  TextInputSize,
} from './type'
import { amountSuggestionValues, formatAmountSuggestion } from './utils'

const SuggestionChip = memo(function SuggestionChip({
  amount,
  label,
  onSelect,
}: AmountSuggestionChipProps) {
  const handlePress = useCallback(() => onSelect(amount), [amount, onSelect])
  return (
    <MyChip label={label} size="medium" type="outlined" elevation="none" onPress={handlePress} />
  )
})

const INPUT_FONT_SIZE = 16
const INPUT_HEIGHT = 40
const INPUT_HEIGHT_LARGE = 100
const DEFAULT_HEIGHT_BY_SIZE: Record<TextInputSize, number> = {
  small: INPUT_HEIGHT,
  large: INPUT_HEIGHT_LARGE,
}

function selectAllOnFocusTarget(event: unknown) {
  if (Platform.OS !== 'web') {
    return
  }
  if (!event || typeof event !== 'object' || !('target' in event)) {
    return
  }
  const { target } = event
  if (!target || typeof target !== 'object' || !('select' in target)) {
    return
  }
  const select = target.select
  if (typeof select === 'function') {
    select.call(target)
  }
}

function resolveNumberFormatOptions(
  numberFormat: MyTextInputProps['numberFormat'],
  appLanguage: string,
): FormatDisplayNumberOptions | null {
  if (!numberFormat) {
    return null
  }
  if (numberFormat === true) {
    return { locale: appLanguage, maxFractionDigits: 2 }
  }
  return {
    locale: numberFormat.locale ?? appLanguage,
    maxFractionDigits: numberFormat.maxFractionDigits ?? 2,
    allowNegative: numberFormat.allowNegative,
  }
}

const MyTextInput = memo(
  forwardRef<MyTextInputRef, MyTextInputProps>(function MyTextInput(
    {
      title,
      subTitle,
      startIcon,
      endIcon,
      disabled = false,
      error = false,
      errorMessage,
      editable = true,
      useBottomSheetTextInput = false,
      showCurrentLength,
      maxLength,
      startText,
      endText,
      onStartIconPress,
      onEndIconPress,
      width = 'auto',
      size = 'small',
      height,
      borderless = false,
      onFocus: onFocusProp,
      onBlur: onBlurProp,
      onChangeText: onChangeTextProp,
      inputStyle,
      inputRowStyle: inputRowStyleProp,
      ignoreValue,
      required = false,
      numberFormat = false,
      amountSuggestions = false,
      value,
      style: styleProp,
      ...rest
    },
    ref,
  ) {
    const styles = useThemedStyles(generateStyles)
    const { i18n } = useTranslation()
    const isMobileSize = useIsMobileSize()
    const TextInputComponent =
      Platform.OS === 'web' || !isMobileSize
        ? TextInput
        : useBottomSheetTextInput
          ? BottomSheetTextInput
          : TextInput
    const containerStyle = useMemo(
      () =>
        getContainerStyle(
          pickContainerProps(rest as Record<string, unknown>) as Parameters<
            typeof getContainerStyle
          >[0],
        ),
      [rest],
    )
    const hasContainerStyle = Object.keys(containerStyle).length > 0
    const viewProps = omitContainerProps(rest as Record<string, unknown>)
    const [isFocused, setIsFocused] = useState(false)
    const numberFormatOptions = useMemo(
      () => resolveNumberFormatOptions(numberFormat, i18n.language),
      [i18n.language, numberFormat],
    )

    const [displayValue, setDisplayValue] = useState(() => {
      if (!numberFormatOptions || typeof value !== 'string') {
        return undefined as string | undefined
      }
      return formatDisplayNumber(value, numberFormatOptions)
    })

    useEffect(() => {
      if (!numberFormatOptions) {
        setDisplayValue(undefined)
        return
      }
      if (isFocused) {
        return
      }
      setDisplayValue(
        formatDisplayNumber(typeof value === 'string' ? value : '', numberFormatOptions),
      )
    }, [isFocused, numberFormatOptions, value])

    const handleFocus = useCallback(
      (e: unknown) => {
        setIsFocused(true)
        if (numberFormatOptions) {
          requestAnimationFrame(() => {
            selectAllOnFocusTarget(e)
          })
        }
        onFocusProp?.(e as Parameters<NonNullable<typeof onFocusProp>>[0])
      },
      [numberFormatOptions, onFocusProp],
    )
    const handleBlur = useCallback(
      (e: unknown) => {
        setIsFocused(false)
        if (numberFormatOptions && typeof value === 'string') {
          setDisplayValue(formatDisplayNumber(value, numberFormatOptions))
        }
        onBlurProp?.(e as Parameters<NonNullable<typeof onBlurProp>>[0])
      },
      [numberFormatOptions, onBlurProp, value],
    )

    const handleChangeText = useCallback(
      (text: string) => {
        if (!numberFormatOptions) {
          onChangeTextProp?.(text)
          return
        }
        const next = sanitizeDisplayNumberInput(text, numberFormatOptions)
        setDisplayValue(next.display)
        onChangeTextProp?.(next.value)
      },
      [numberFormatOptions, onChangeTextProp],
    )

    const state: 'default' | 'disabled' | 'error' | 'focus' = error
      ? 'error'
      : disabled
        ? 'disabled'
        : isFocused
          ? 'focus'
          : 'default'
    const stateColors = styles.stateColors[state]

    const widthStyle: ViewStyle = useMemo(() => {
      switch (width) {
        case 'auto':
          return { width: '100%' }
        default:
          return { width }
      }
    }, [width])

    const resolvedHeight = height ?? DEFAULT_HEIGHT_BY_SIZE[size]
    const isSingleRowMultiline = Boolean(rest.multiline) && resolvedHeight <= INPUT_HEIGHT
    const inputRowStateStyle = useMemo(
      () => ({
        borderColor: stateColors.border,
        height: resolvedHeight,
        ...(borderless ? { borderWidth: 0, backgroundColor: 'transparent' } : null),
      }),
      [borderless, stateColors.border, resolvedHeight],
    )
    const inputDynamicStyle = useMemo(
      () => ({
        fontSize: INPUT_FONT_SIZE,
        color: stateColors.value,
        alignItems: resolvedHeight > INPUT_HEIGHT ? 'flex-start' : 'center',
        minHeight: INPUT_HEIGHT,
        height: resolvedHeight,
      }),
      [stateColors.value, resolvedHeight],
    )
    const webInputStyle = useMemo(
      () =>
        Platform.OS === 'web'
          ? ({ outlineStyle: 'none', outlineWidth: 0 } as unknown as TextStyle)
          : undefined,
      [],
    )

    const rootStyle = hasContainerStyle
      ? [styles.container, widthStyle, containerStyle, styleProp]
      : [styles.container, widthStyle, styleProp]
    const passThroughPress = !editable || disabled
    const endIconInteractive = Boolean(onEndIconPress) && !disabled

    const handleEndIconPress = useCallback(
      (event: GestureResponderEvent) => {
        event.stopPropagation()
        onEndIconPress?.()
      },
      [onEndIconPress],
    )

    const suggestions = useMemo(() => {
      if (!amountSuggestions || disabled || typeof value !== 'string') return []
      return amountSuggestionValues(value)
    }, [amountSuggestions, disabled, value])

    const handleSuggestion = useCallback(
      (amount: string) => {
        onChangeTextProp?.(amount)
        if (numberFormatOptions) {
          setDisplayValue(formatDisplayNumber(amount, numberFormatOptions))
        }
      },
      [numberFormatOptions, onChangeTextProp],
    )

    const resolvedValue = numberFormatOptions
      ? (displayValue ??
        formatDisplayNumber(typeof value === 'string' ? value : '', numberFormatOptions))
      : value

    const wrapReadOnlyInput = Platform.OS === 'android' && passThroughPress
    // Android EditText keeps the theme's vertical padding: 16px text + padding is taller than the
    // 40px field, so the EditText counts as vertically scrollable and keeps the touch — a swipe
    // starting on any input did not scroll the page. Single-line fields drop it and centre instead.
    const isAndroidSingleLine = Platform.OS === 'android' && !rest.multiline
    const inputElement = (
      <TextInputComponent
        ref={ref as any}
        {...viewProps}
        pointerEvents={passThroughPress ? 'none' : 'auto'}
        value={ignoreValue ? undefined : resolvedValue}
        editable={!disabled && editable}
        selectTextOnFocus={Boolean(numberFormatOptions)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChangeText={handleChangeText}
        textAlignVertical={isAndroidSingleLine ? 'center' : 'top'}
        style={[
          styles.inputBase,
          inputDynamicStyle as TextStyle,
          isAndroidSingleLine && styles.inputAndroidSingleLine,
          resolvedHeight > INPUT_HEIGHT && styles.inputMultilinePadding,
          isSingleRowMultiline && styles.inputMultilineSingleRow,
          webInputStyle,
          inputStyle,
        ]}
        placeholderTextColor={stateColors.placeholder}
        maxLength={maxLength}
      />
    )

    return (
      <View style={rootStyle} pointerEvents={passThroughPress ? 'box-none' : 'auto'}>
        <FormFieldLabel
          title={title}
          subTitle={subTitle}
          required={required}
          error={!!error}
          style={styles.title}
        />
        <MyView
          pointerEvents={passThroughPress ? 'box-none' : 'auto'}
          style={[styles.inputRow, inputRowStateStyle, inputRowStyleProp]}
        >
          {!!startText && (
            <MyText typography="body" color="text/active/secondary">
              {startText}
            </MyText>
          )}
          {!isNil(startIcon) && (
            <TouchableOpacity
              onPress={onStartIconPress}
              disabled={!onStartIconPress || disabled}
              style={styles.iconWrap}
              hitSlop={8}
            >
              {startIcon}
            </TouchableOpacity>
          )}
          {wrapReadOnlyInput ? (
            // Android ignores pointerEvents on the native EditText: a read-only field (e.g. a
            // dropdown trigger) kept the touch, so a swipe starting on it did not scroll the page.
            <View pointerEvents="none" style={styles.readOnlyInputWrap}>
              {inputElement}
            </View>
          ) : (
            inputElement
          )}
          {!isNil(endIcon) && (
            <TouchableOpacity
              onPress={handleEndIconPress}
              disabled={!endIconInteractive}
              style={[
                styles.iconWrap,
                endIconInteractive ? styles.iconWrapInteractive : styles.iconWrapPassthrough,
              ]}
              hitSlop={8}
            >
              {endIcon}
            </TouchableOpacity>
          )}
          {!!endText && (
            <MyText typography="body" color="text/active/secondary">
              {endText}
            </MyText>
          )}
        </MyView>

        {suggestions.length > 0 ? (
          <MyView style={styles.suggestions}>
            {suggestions.map((amount) => (
              <SuggestionChip
                key={`amount-suggestion-${amount}`}
                amount={amount}
                label={formatAmountSuggestion(amount, i18n.language)}
                onSelect={handleSuggestion}
              />
            ))}
          </MyView>
        ) : null}

        {!isNil(maxLength) && !!showCurrentLength && (
          <MyText typography="caption" color="text/active/tertiary" alignSelf={'flex-end'}>
            {value?.length ?? 0}/{maxLength}
          </MyText>
        )}

        <FormFieldError
          error={error && !!errorMessage ? { message: errorMessage } : undefined}
          style={error && !!errorMessage ? styles.error : undefined}
        />
      </View>
    )
  }),
)

MyTextInput.displayName = 'MyTextInput'

export default MyTextInput
