import { memo, useCallback, useMemo, useRef, type ComponentProps, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'

import MyChip from '@/components/elements/my-chip'
import MyView from '@/components/elements/my-view'
import { isWeb } from '@/constants/dimensions'
import { useThemedStyles } from '@/theme/theme-context'

import { generateStyles } from './styles'
import type { AmountSuggestionChipProps, AmountSuggestionsProps } from './type'
import { amountSuggestionValues, formatAmountSuggestion } from './utils'

type ChipHitProps = ComponentProps<typeof MyView> & {
  onMouseDown?: (event: { preventDefault?: () => void }) => void
}

/** MyView has no mouse-down prop; web needs it so a chip press does not blur the field first. */
const ChipHit = MyView as ComponentType<ChipHitProps>

const SuggestionChip = memo(function SuggestionChip({
  amount,
  label,
  onSelect,
}: AmountSuggestionChipProps) {
  const appliedOnMouseDown = useRef(false)
  const handlePress = useCallback(() => {
    if (appliedOnMouseDown.current) {
      appliedOnMouseDown.current = false
      return
    }
    onSelect(amount)
  }, [amount, onSelect])
  const handleMouseDown = useCallback(
    (event: { preventDefault?: () => void }) => {
      // Blur on mouse-down drops the click, so the amount never lands. Apply here and keep focus.
      event.preventDefault?.()
      appliedOnMouseDown.current = true
      onSelect(amount)
    },
    [amount, onSelect],
  )
  return (
    <ChipHit onMouseDown={isWeb ? handleMouseDown : undefined}>
      <MyChip label={label} size="medium" type="outlined" elevation="none" onPress={handlePress} />
    </ChipHit>
  )
})

/** Word chips under a money field: typing "4" offers 4 nghìn … 4 triệu, up to 300 tỷ. */
function AmountSuggestions({
  value,
  disabled = false,
  maxCount,
  onSelect,
}: AmountSuggestionsProps) {
  const styles = useThemedStyles(generateStyles)
  const { i18n } = useTranslation()
  const suggestions = useMemo(
    () => (disabled || maxCount <= 0 ? [] : amountSuggestionValues(value).slice(0, maxCount)),
    [disabled, maxCount, value],
  )

  if (suggestions.length === 0) return null

  return (
    <MyView style={styles.row}>
      {suggestions.map((amount) => (
        <SuggestionChip
          key={`amount-suggestion-${amount}`}
          amount={amount}
          label={formatAmountSuggestion(amount, i18n.language)}
          onSelect={onSelect}
        />
      ))}
    </MyView>
  )
}

export default memo(AmountSuggestions)
