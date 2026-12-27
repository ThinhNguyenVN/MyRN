import { act, render } from '@testing-library/react-native'
import { createRef, type ReactNode } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { MyThemeProvider } from '@/theme/theme-context'

import MyBottomSheet from './my-bottom-sheet'
import type { MyBottomSheetRef } from './type'

const mockDismiss = jest.fn()
/** Called with the sheet's `onDismiss` on every render. */
const mockSheetRendered = jest.fn()
const fireNativeDismiss = () => mockSheetRendered.mock.lastCall?.[0]?.()

let mockPathname = '/a'
jest.mock('expo-router', () => ({ usePathname: () => mockPathname }))
jest.mock('expo-constants', () => ({ __esModule: true, default: { appOwnership: null } }))
jest.mock('@expo/ui/community/bottom-sheet', () => {
  const { forwardRef, useImperativeHandle } = jest.requireActual('react')
  return {
    BottomSheetModal: forwardRef(function Sheet(props: { onDismiss?: () => void }, ref: unknown) {
      mockSheetRendered(props.onDismiss)
      useImperativeHandle(ref, () => ({ present: jest.fn(), dismiss: mockDismiss }))
      return null
    }),
    BottomSheetScrollView: () => null,
    BottomSheetView: () => null,
  }
})
jest.mock('react-native-gesture-handler', () => {
  const { View } = jest.requireActual('react-native')
  const chain: Record<string, unknown> = {}
  const proxy: unknown = new Proxy(chain, { get: () => () => proxy })
  return {
    Gesture: { Pan: () => proxy },
    GestureDetector: ({ children }: { children: unknown }) => children,
    GestureHandlerRootView: View,
  }
})
jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual('react-native')
  return {
    __esModule: true,
    default: { View },
    Extrapolation: { CLAMP: 'clamp' },
    interpolate: () => 0,
    runOnJS: (fn: unknown) => fn,
    useAnimatedStyle: () => ({}),
    useSharedValue: (v: number) => ({ value: v }),
    withSpring: (v: number) => v,
    withTiming: (v: number) => v,
  }
})
jest.mock('@/hooks/dimenstions-hooks', () => ({
  ...jest.requireActual('@/hooks/dimenstions-hooks'),
  useIsMobileSize: () => true,
}))

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <MyThemeProvider value="light">{children}</MyThemeProvider>
    </SafeAreaProvider>
  )
}

describe('MyBottomSheet (native sheet)', () => {
  beforeEach(() => {
    mockDismiss.mockClear()
    mockPathname = '/a'
  })

  it('hides the native sheet once when the owner closes it again from onClosed', () => {
    const ref = createRef<MyBottomSheetRef>()
    render(
      <MyBottomSheet ref={ref} title="Sheet" onClosed={() => ref.current?.close()}>
        {null}
      </MyBottomSheet>,
      { wrapper: Wrapper },
    )

    act(() => ref.current?.close())
    expect(mockDismiss).not.toHaveBeenCalled()

    act(() => ref.current?.open())
    act(() => ref.current?.close())
    act(() => fireNativeDismiss())
    expect(mockDismiss).toHaveBeenCalledTimes(1)

    act(() => ref.current?.open())
    act(() => ref.current?.close())
    expect(mockDismiss).toHaveBeenCalledTimes(2)
  })

  describe('controlled by `visible`', () => {
    function renderControlled() {
      const onClose = jest.fn()
      // The title follows the path only to get past `memo`: the mocked hook cannot trigger a render.
      const sheet = (visible: boolean) => (
        <MyBottomSheet title={mockPathname} visible={visible} onClose={onClose}>
          {null}
        </MyBottomSheet>
      )
      const { rerender } = render(sheet(true), { wrapper: Wrapper })
      return { onClose, show: (visible: boolean) => rerender(sheet(visible)) }
    }

    it('tells the owner when the user swipes the sheet away', () => {
      const { onClose } = renderControlled()
      act(() => fireNativeDismiss())
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('tells the owner when the route changes', () => {
      const { onClose, show } = renderControlled()
      mockPathname = '/b'
      show(true)
      expect(mockDismiss).toHaveBeenCalledTimes(1)
      act(() => fireNativeDismiss())
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('does not report a close the owner asked for', () => {
      const { onClose, show } = renderControlled()
      show(false)
      expect(mockDismiss).toHaveBeenCalledTimes(1)
      act(() => fireNativeDismiss())
      expect(onClose).not.toHaveBeenCalled()
    })
  })
})
