import { act, render } from '@testing-library/react-native'
import { createRef } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { MyThemeProvider } from '@/theme/theme-context'

import ConfirmationRoot from './confirmation-root'
import type { ConfirmationRef } from './type'

// Not what is under test, and their Expo native modules do not load in Jest.
jest.mock('@/components/elements/my-image', () => ({ __esModule: true, default: () => null }))
jest.mock('@/components/elements/my-text-input', () => ({ __esModule: true, default: () => null }))

// RN-web creates the portal of a `Modal` when it mounts and keeps it after it closes; with equal
// z-index the later portal is on top. A sheet mounted after the root confirmation would cover it,
// so every `show` must mount a fresh `Modal` (new portal, last in the page).
const mockModal = { mounts: 0 }
// iOS shows the dialog in a `FullWindowOverlay` (a `Modal` cannot present over a native sheet);
// the `Modal` path is every other platform.
const mockPlatform = { OS: 'android' }
jest.mock('react-native', () => {
  const React = jest.requireActual('react')
  const actual = jest.requireActual('react-native')
  const MockModal = ({ visible, children }: { visible: boolean; children: React.ReactNode }) => {
    React.useEffect(() => {
      mockModal.mounts += 1
    }, [])
    return visible ? <actual.View>{children}</actual.View> : null
  }
  return new Proxy(actual, {
    get: (target, key) => {
      if (key === 'Modal') {
        return MockModal
      }
      // `mockPlatform` is still unset while the imports above load (jest hoists them).
      if (key === 'Platform' && typeof mockPlatform !== 'undefined') {
        return { ...target.Platform, OS: mockPlatform.OS }
      }
      return target[key]
    },
  })
})

function setup(os = 'android') {
  mockPlatform.OS = os
  mockModal.mounts = 0
  const ref = createRef<ConfirmationRef>()
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 400, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <MyThemeProvider value="light">
        <ConfirmationRoot ref={ref} />
      </MyThemeProvider>
    </SafeAreaProvider>,
  )
  return ref
}

describe('ConfirmationRoot stacking', () => {
  it('mounts a new Modal for every confirmation, none while it stays closed', async () => {
    const ref = setup()
    expect(mockModal.mounts).toBe(0)

    let first: Promise<boolean> | undefined
    act(() => {
      first = ref.current?.show({ message: 'one' })
    })
    expect(mockModal.mounts).toBe(1)

    act(() => ref.current?.hide())
    await expect(first).resolves.toBe(false)
    expect(mockModal.mounts).toBe(1)

    // Without the per-show key this stays 1: the first portal is reused and a sheet mounted since
    // then would sit above the confirmation.
    act(() => {
      void ref.current?.show({ message: 'two' })
    })
    expect(mockModal.mounts).toBe(2)
  })

  it('still refuses a second confirmation while one is open', async () => {
    const ref = setup()
    act(() => {
      void ref.current?.show({ message: 'one' })
    })
    await expect(ref.current?.show({ message: 'two' })).rejects.toThrow('another confirmation')
  })

  it('uses no Modal on iOS, so it can show over a native sheet', () => {
    const ref = setup('ios')
    act(() => {
      void ref.current?.show({ message: 'one' })
    })
    expect(mockModal.mounts).toBe(0)
  })
})
