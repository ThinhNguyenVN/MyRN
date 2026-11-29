import { memo, useCallback, useState } from 'react'
import { TextInput } from 'react-native'

import MyChip from '@/components/elements/my-chip'
import MyText from '@/components/elements/my-text'
import MyTextInput from '@/components/elements/my-text-input'
import MyView from '@/components/elements/my-view'
import { useThemedStyles } from '@/theme/theme-context'

import { DEFAULT_ITEM_MAX_LENGTH, EDIT_CHAR_WIDTH, EDIT_MIN_WIDTH, generateStyles } from './styles'
import type { ChipListInputProps } from './type'
import { commitEdit, mergeItems, SEPARATORS } from './utils'

/**
 * Multi-value field: one input adds a chip (Enter, comma, paste or leaving the input), tapping a
 * chip edits it in place (empty removes it, a duplicate is reverted), the x removes it.
 */
function ChipListInput({
  title,
  hint,
  placeholder,
  values,
  disabled = false,
  error = false,
  errorMessage,
  itemMaxLength = DEFAULT_ITEM_MAX_LENGTH,
  testID,
  onChange,
}: ChipListInputProps) {
  const styles = useThemedStyles(generateStyles)
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState<number | null>(null)
  const [editDraft, setEditDraft] = useState('')

  const addFrom = useCallback(
    (text: string) => {
      const next = mergeItems(values, text)
      if (next.length !== values.length) onChange(next)
      setDraft('')
    },
    [onChange, values],
  )

  const handleDraftChange = useCallback(
    (text: string) => {
      if (SEPARATORS.test(text)) addFrom(text)
      else setDraft(text)
    },
    [addFrom],
  )
  const handleDraftCommit = useCallback(() => addFrom(draft), [addFrom, draft])

  const handleRemove = useCallback(
    (index: number) => onChange(values.filter((_, i) => i !== index)),
    [onChange, values],
  )
  const handleStartEdit = useCallback(
    (index: number) => {
      setEditing(index)
      setEditDraft(values[index] ?? '')
    },
    [values],
  )
  const handleEditCommit = useCallback(() => {
    if (editing === null) return
    const next = commitEdit(values, editing, editDraft)
    if (next !== values) onChange(next)
    setEditing(null)
  }, [editDraft, editing, onChange, values])

  return (
    <MyView style={styles.root}>
      {title ? <MyText typography="label">{title}</MyText> : null}
      {hint ? (
        <MyText typography="caption" color="text/active/secondary">
          {hint}
        </MyText>
      ) : null}
      <MyTextInput
        value={draft}
        onChangeText={handleDraftChange}
        onSubmitEditing={handleDraftCommit}
        onBlur={handleDraftCommit}
        placeholder={placeholder}
        maxLength={itemMaxLength}
        size="small"
        error={error}
        errorMessage={errorMessage}
        editable={!disabled}
        blurOnSubmit={false}
        testID={testID ? `${testID}-input` : undefined}
      />
      {values.length > 0 ? (
        <MyView style={styles.chips}>
          {values.map((value, index) =>
            editing === index ? (
              <TextInput
                key={`chip-edit-${index}`}
                value={editDraft}
                onChangeText={setEditDraft}
                onSubmitEditing={handleEditCommit}
                onBlur={handleEditCommit}
                maxLength={itemMaxLength}
                style={[
                  styles.edit,
                  { width: Math.max(EDIT_MIN_WIDTH, editDraft.length * EDIT_CHAR_WIDTH) },
                ]}
                autoFocus
                testID={testID ? `${testID}-edit` : undefined}
              />
            ) : (
              <MyChip
                key={`chip-${value}`}
                label={value}
                type="outlined"
                size="small"
                showClose
                disabled={disabled}
                onPress={() => handleStartEdit(index)}
                onClose={() => handleRemove(index)}
                testID={testID ? `${testID}-chip-${index}` : undefined}
              />
            ),
          )}
        </MyView>
      ) : null}
    </MyView>
  )
}

export default memo(ChipListInput)
