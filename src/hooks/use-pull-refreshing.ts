import { useCallback, useEffect, useState } from 'react'

/**
 * True only while a refresh the user pulled for is running. Passing `isFetching` straight to a list
 * shows the pull-to-refresh spinner (and its check mark) over the first card on every background load.
 */
export function usePullRefreshing(isFetching: boolean, refresh: () => void) {
  const [isRefreshing, setIsRefreshing] = useState(false)

  useEffect(() => {
    if (isRefreshing && !isFetching) setIsRefreshing(false)
  }, [isFetching, isRefreshing])

  const onRefresh = useCallback(() => {
    setIsRefreshing(true)
    refresh()
  }, [refresh])

  return { isRefreshing, onRefresh }
}
