export type AmountSuggestionsProps = {
  /** Canonical amount, digits only (`300000`). */
  value: string
  disabled?: boolean
  /** Chips to show, already capped for the field width. `0` renders nothing. */
  maxCount: number
  onSelect: (amount: string) => void
}

export type AmountSuggestionChipProps = {
  amount: string
  label: string
  onSelect: (amount: string) => void
}
