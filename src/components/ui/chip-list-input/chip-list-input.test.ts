import { commitEdit, mergeItems } from './utils'

describe('mergeItems', () => {
  it('splits on commas and newlines, trims and skips empties', () => {
    expect(mergeItems(['a'], ' b, c\n\n d ,')).toEqual(['a', 'b', 'c', 'd'])
  })

  it('skips case-insensitive duplicates, including within the pasted text', () => {
    expect(mergeItems(['Kg'], 'kg, Box, box')).toEqual(['Kg', 'Box'])
  })

  it('returns an equal list when nothing is new', () => {
    expect(mergeItems(['a'], ' , ')).toEqual(['a'])
  })
})

describe('commitEdit', () => {
  const values = ['a', 'b', 'c']

  it('replaces the edited item with the trimmed text', () => {
    expect(commitEdit(values, 1, ' x ')).toEqual(['a', 'x', 'c'])
  })

  it('removes the item when emptied', () => {
    expect(commitEdit(values, 0, '  ')).toEqual(['b', 'c'])
  })

  it('reverts (same reference) when the text duplicates another item', () => {
    expect(commitEdit(values, 0, 'B')).toBe(values)
  })

  it('allows keeping the same text with different case on the same item', () => {
    expect(commitEdit(values, 0, 'A')).toEqual(['A', 'b', 'c'])
  })
})
