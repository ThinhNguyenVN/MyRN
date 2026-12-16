/** Typing "4" offers 4 nghìn … 4 triệu. Nothing above 300 tỷ. */
const AMOUNT_SUGGESTION_FACTORS = [1_000, 10_000, 100_000, 1_000_000] as const
const AMOUNT_SUGGESTION_MAX = 300_000_000_000
/** `base × 1.000` already passes 300 tỷ past this many digits. */
const AMOUNT_SUGGESTION_MAX_DIGITS = 9

/** A chip row narrower than this wraps and breaks the field, so it stays hidden. */
const AMOUNT_SUGGESTION_MIN_WIDTH = 220
/** Medium outlined chip: padding and border, plus a little slack so the last chip is not clipped. */
const AMOUNT_SUGGESTION_CHIP_SIDE = 40
/** Label is 12px; a bit wide so a chip is not clipped at the edge. */
const AMOUNT_SUGGESTION_CHAR = 8
const AMOUNT_SUGGESTION_CHIP_GAP = 8

function chipWidth(label: string): number {
  return AMOUNT_SUGGESTION_CHIP_SIDE + label.length * AMOUNT_SUGGESTION_CHAR
}

/** How many of `labels` fit on one line. `0` hides the row. */
export function amountSuggestionLimit(width: number, labels: readonly string[]): number {
  if (width < AMOUNT_SUGGESTION_MIN_WIDTH) return 0
  let used = 0
  let count = 0
  for (const label of labels) {
    const next = used + (count > 0 ? AMOUNT_SUGGESTION_CHIP_GAP : 0) + chipWidth(label)
    if (next > width) break
    used = next
    count += 1
  }
  return count
}

const SUGGESTION_UNITS = {
  vi: [
    { size: 1_000_000_000, name: 'tỷ' },
    { size: 1_000_000, name: 'triệu' },
    { size: 1_000, name: 'nghìn' },
  ],
  en: [
    { size: 1_000_000_000, name: 'billion' },
    { size: 1_000_000, name: 'million' },
    { size: 1_000, name: 'thousand' },
  ],
} as const

export function amountSuggestionValues(typed: string): string[] {
  if (!/^\d+$/.test(typed) || typed.length > AMOUNT_SUGGESTION_MAX_DIGITS) return []
  const base = Number(typed)
  if (!(base > 0)) return []
  return AMOUNT_SUGGESTION_FACTORS.map((factor) => base * factor)
    .filter((value) => value <= AMOUNT_SUGGESTION_MAX)
    .map(String)
}

/** Chip label: `4000` → "4 nghìn", `4000000` → "4 triệu". */
export function formatAmountSuggestion(amount: string, locale?: string): string {
  const value = Number(amount)
  if (!Number.isFinite(value) || value <= 0) return amount
  const isEn = locale?.toLowerCase().startsWith('en') ?? false
  const units = isEn ? SUGGESTION_UNITS.en : SUGGESTION_UNITS.vi
  const unit = units.find((item) => value >= item.size)
  if (!unit) {
    return new Intl.NumberFormat(isEn ? 'en-US' : 'vi-VN', { maximumFractionDigits: 0 }).format(
      value,
    )
  }
  const scaled = Math.round((value / unit.size) * 100) / 100
  const text = new Intl.NumberFormat(isEn ? 'en-US' : 'vi-VN', {
    maximumFractionDigits: 2,
  }).format(scaled)
  return `${text} ${unit.name}`
}
