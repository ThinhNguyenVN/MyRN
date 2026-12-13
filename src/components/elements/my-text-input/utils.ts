/** Typing "4" offers 4 nghìn … 4 triệu. Nothing above 300 tỷ, or once the amount is already long. */
const AMOUNT_SUGGESTION_FACTORS = [1_000, 10_000, 100_000, 1_000_000] as const
const AMOUNT_SUGGESTION_MAX = 300_000_000_000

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
  if (!/^\d+$/.test(typed) || typed.length > 6) return []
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
