import { useCallback } from 'react'

import { Confirmation } from '@/components/ui/confirmation'
import type { ConfirmationInput } from '@/components/ui/confirmation/type'
import { Toast } from '@/components/ui/toast'
import { getApiFailureMessage } from '@/utils/api-error'

export type ConfirmedActionParams = {
  title: string
  message: string
  confirmText: string
  /** Dismiss button; set it when the action itself is a cancel ("Hủy" next to "Hủy đơn"). */
  cancelText?: string
  successText: string
  errorText: string
  /** Receives the typed reason when `reasonInput` is set (`''` when left empty). */
  action: (reason?: string) => Promise<unknown>
  type?: 'info' | 'error'
  /** Ask for an optional text (e.g. a cancel reason) in the confirmation dialog. */
  reasonInput?: ConfirmationInput
  /** Custom error UI (e.g. a dedicated dialog); return `true` when handled (no toast). */
  handleError?: (error: unknown) => Promise<boolean> | boolean
}

/**
 * Shared pattern for a confirm-then-act row action on a list (approve/cancel/delete an order, ...):
 * open a confirm dialog → run the action → toast the result → call `onSuccess` (if given).
 *
 * There is no need for `onSuccess: paging.resetPaging` — a mutation should instead patch the RTK
 * Query cache directly via `onQueryStarted` + `api.util.updateQueryData` (with
 * `selectCachedArgsForQuery` to patch every cached page, not just the active one), so every list
 * page shows the mutation's effect immediately regardless of which page is on screen, without
 * depending on a refetch happening to target the right page. `onSuccess` is still exposed for a
 * feature that needs an extra side effect after a successful action beyond that cache patch.
 */
export function useServerListConfirmedAction(onSuccess?: () => void) {
  return useCallback(
    async ({
      title,
      message,
      confirmText,
      cancelText,
      successText,
      errorText,
      action,
      type,
      handleError,
      reasonInput,
    }: ConfirmedActionParams) => {
      let reason: string | undefined
      if (reasonInput) {
        const typed = await Confirmation.prompt({
          title,
          message,
          confirmText,
          cancelText,
          type,
          input: reasonInput,
        })
        if (typed === null) return
        reason = typed
      } else {
        const confirmed = await Confirmation.confirm({
          title,
          message,
          confirmText,
          cancelText,
          type,
        })
        if (!confirmed) {
          return
        }
      }
      try {
        await action(reason)
        onSuccess?.()
        Toast.show({ text: successText, type: 'success' })
      } catch (error) {
        if (handleError && (await handleError(error))) return
        Toast.show({ text: getApiFailureMessage(error, errorText), type: 'error' })
      }
    },
    [onSuccess],
  )
}
