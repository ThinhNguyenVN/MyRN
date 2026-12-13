import { memo, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import MyChip from '@/components/elements/my-chip'
import MyView from '@/components/elements/my-view'
import { useThemedStyles } from '@/theme/theme-context'

import { generateStyles } from './styles'
import type { AmountSuggestionChipProps, AmountSuggestionsProps } from './type'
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

/** Word chips under a money field: typing "4" offers 4 nghìn … 4 triệu, up to 300 tỷ. */
function AmountSuggestions({ value, disabled = false, onSelect }: AmountSuggestionsProps) {
  const styles = useThemedStyles(generateStyles)
  const { i18n } = useTranslation()
  const suggestions = useMemo(
    () => (disabled ? [] : amountSuggestionValues(value)),
    [disabled, value],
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
