export type ChipListInputProps = {
  /** Omit when the surrounding section card already carries the title. */
  title?: string
  hint?: string
  placeholder?: string
  values: string[]
  disabled?: boolean
  error?: boolean
  errorMessage?: string
  /** Max characters of one item (default 100). */
  itemMaxLength?: number
  /** Derives `${testID}-input`, `${testID}-edit` and `${testID}-chip-<index>`. */
  testID?: string
  onChange: (values: string[]) => void
}
