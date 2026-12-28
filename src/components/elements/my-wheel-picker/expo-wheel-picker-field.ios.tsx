import React, { memo, useCallback, useMemo } from 'react'
import { Host, Picker, Text } from '@expo/ui/swift-ui'
import { disabled, fixedSize, foregroundStyle, pickerStyle, tag } from '@expo/ui/swift-ui/modifiers'
import { isNil } from 'lodash'

import { resolveIndexFromPickerSelection } from '@/components/elements/picker-engine'
import { useTheme } from '@/theme/theme-context'

import type { ExpoWheelPickerFieldProps } from './type'

/**
 * Native wheel engine for MyWheelPicker (iOS). Item label color from brand token.
 * Not `@expo/ui/community/picker`: since SDK 58 its host pins the wheel to the left edge and
 * offers no `alignment`.
 */
const ExpoWheelPickerField = memo(function ExpoWheelPickerField({
  items,
  selectedIndex,
  onSelectIndex,
  enabled = true,
}: ExpoWheelPickerFieldProps) {
  const { getColor } = useTheme()
  const labelColor = getColor('text/active/primary')
  // SwiftUI Picker tags values as strings — keep selection type aligned.
  const selectedValue = useMemo(() => {
    const raw = items[selectedIndex]?.value ?? items[0]?.value
    return isNil(raw) ? undefined : String(raw)
  }, [items, selectedIndex])

  const handleValueChange = useCallback(
    (itemValue: string | undefined) => {
      const itemIndex = items.findIndex((item) => String(item.value) === itemValue)
      const nextIndex = resolveIndexFromPickerSelection(itemValue, itemIndex, items)
      if (nextIndex >= 0) onSelectIndex(nextIndex)
    },
    [items, onSelectIndex],
  )

  const modifiers = useMemo(
    () => [pickerStyle('wheel'), fixedSize(), disabled(!enabled)],
    [enabled],
  )

  return (
    <Host matchContents={{ vertical: true }} alignment="top" ignoreSafeArea="all">
      <Picker modifiers={modifiers} selection={selectedValue} onSelectionChange={handleValueChange}>
        {items.map((item) => (
          <Text
            key={String(item.value)}
            modifiers={[tag(String(item.value)), foregroundStyle(labelColor)]}
          >
            {item.label}
          </Text>
        ))}
      </Picker>
    </Host>
  )
})

ExpoWheelPickerField.displayName = 'ExpoWheelPickerField'

export default ExpoWheelPickerField
