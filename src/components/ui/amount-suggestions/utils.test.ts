import { amountSuggestionLimit, amountSuggestionValues, formatAmountSuggestion } from './utils'

describe('amountSuggestionValues', () => {
  it('scales a short amount by thousands', () => {
    expect(amountSuggestionValues('425')).toEqual(['425000', '4250000', '42500000', '425000000'])
    expect(amountSuggestionValues('3')).toEqual(['3000', '30000', '300000', '3000000'])
    expect(amountSuggestionValues('300000')).toEqual([
      '300000000',
      '3000000000',
      '30000000000',
      '300000000000',
    ])
  })

  it('names a suggestion in thousands and millions', () => {
    expect(formatAmountSuggestion('4000', 'vi')).toBe('4 nghìn')
    expect(formatAmountSuggestion('40000', 'vi')).toBe('40 nghìn')
    expect(formatAmountSuggestion('400000', 'vi')).toBe('400 nghìn')
    expect(formatAmountSuggestion('4000000', 'vi')).toBe('4 triệu')
    expect(formatAmountSuggestion('4250000', 'vi')).toBe('4,25 triệu')
    expect(formatAmountSuggestion('1000000000', 'vi')).toBe('1 tỷ')
    expect(formatAmountSuggestion('300000000', 'vi')).toBe('300 triệu')
    expect(formatAmountSuggestion('3000000000', 'vi')).toBe('3 tỷ')
    expect(formatAmountSuggestion('30000000000', 'vi')).toBe('30 tỷ')
    expect(formatAmountSuggestion('300000000000', 'vi')).toBe('300 tỷ')
    expect(formatAmountSuggestion('4000', 'en')).toBe('4 thousand')
    expect(formatAmountSuggestion('4000000', 'en')).toBe('4 million')
  })

  it('keeps scaling a million until the result passes 300 tỷ', () => {
    expect(amountSuggestionValues('3000000')).toEqual(['3000000000', '30000000000', '300000000000'])
    expect(formatAmountSuggestion('3000000000', 'vi')).toBe('3 tỷ')
    expect(formatAmountSuggestion('30000000000', 'vi')).toBe('30 tỷ')
    expect(formatAmountSuggestion('300000000000', 'vi')).toBe('300 tỷ')
    expect(amountSuggestionValues('5000000')).toEqual(['5000000000', '50000000000'])
    expect(amountSuggestionValues('400000000')).toEqual([])
  })

  it('hides chips in a narrow field and packs the rest on one line', () => {
    const labels = ['3 tỷ', '30 tỷ', '300 tỷ']
    expect(amountSuggestionLimit(0, labels)).toBe(0)
    expect(amountSuggestionLimit(160, labels)).toBe(0)
    expect(amountSuggestionLimit(219, labels)).toBe(0)
    // Half of a 500px form row still fits 3 tỷ and 30 tỷ.
    expect(amountSuggestionLimit(242, labels)).toBe(2)
    expect(amountSuggestionLimit(320, labels)).toBe(3)
  })

  it('offers nothing for an empty, zero, decimal or already-full amount', () => {
    expect(amountSuggestionValues('')).toEqual([])
    expect(amountSuggestionValues('0')).toEqual([])
    expect(amountSuggestionValues('15.5')).toEqual([])
    expect(amountSuggestionValues('4000000000')).toEqual([])
    expect(amountSuggestionValues('400000')).not.toContain('400000000000')
  })
})
