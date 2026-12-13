export type AmountSuggestionsProps = {
  /** Canonical amount, digits only (`300000`). */
  value: string
  disabled?: boolean
  onSelect: (amount: string) => void
}

export type AmountSuggestionChipProps = {
  amount: string
  label: string
  onSelect: (amount: string) => void
}
