/** Characters that end an item while typing or pasting. */
export const SEPARATORS = /[,\n]/

export const sameItem = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Splits `text` on commas / newlines and appends the new, non-empty, case-insensitively unique items. */
export function mergeItems(values: string[], text: string): string[] {
  const next = [...values]
  for (const part of text.split(SEPARATORS)) {
    const item = part.trim()
    if (item && !next.some((existing) => sameItem(existing, item))) next.push(item)
  }
  return next
}

/**
 * Result of committing an in-place edit: an empty value removes the item, a duplicate of another
 * item reverts (returns `values` untouched), otherwise the item is replaced.
 */
export function commitEdit(values: string[], index: number, draft: string): string[] {
  const item = draft.trim()
  if (!item) return values.filter((_, i) => i !== index)
  if (values.some((existing, i) => i !== index && sameItem(existing, item))) return values
  return values.map((existing, i) => (i === index ? item : existing))
}
