import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  Dimensions,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import Constants from 'expo-constants'
import { usePathname } from 'expo-router'
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler'
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { BottomSheetModal, BottomSheetScrollView } from '@expo/ui/community/bottom-sheet'
import { PortalHost, PortalProvider } from '@gorhom/portal'

import MyIcon from '@/components/elements/my-icon'
import MyText from '@/components/elements/my-text'
import MyView from '@/components/elements/my-view'
import MyPressable from '@/components/elements/my-pressable'
import { MODAL_ORIENTATIONS, isAndroid, isWeb } from '@/constants/dimensions'
import { useTheme, useThemedStyles } from '@/theme/theme-context'
import { useIsMobileSize } from '@/hooks/dimenstions-hooks'
import { useKeyboardHeight } from '@/hooks/use-keyboard-height'

import type { MyBottomSheetProps, MyBottomSheetRef } from './type'
import {
  ANDROID_MATERIAL_SHEET_MAX_WIDTH,
  NATIVE_SHEET_FOOTER_ALLOWANCE,
  NATIVE_SHEET_HEADER_ALLOWANCE,
  generateStyles,
} from './styles'

/** Re-export cho các nơi cũ wrap content bằng BottomSheetView/ScrollView. */
export { BottomSheetView, BottomSheetScrollView } from '@expo/ui/community/bottom-sheet'

function ignorePanelPress() {
  // Keep the sheet panel from closing when tapping inside (overlay Pressable is the closer).
}

const isExpoGo = Constants.appOwnership === 'expo'
const DISMISS_TRANSLATION_Y = 120
const DISMISS_VELOCITY_Y = 900
const SHEET_OFFSCREEN_Y = 640

type RnModalSheetProps = {
  visible: boolean
  /** Desktop dialog: panel in the middle of the screen, no drag handle. */
  dialog: boolean
  panDownEnabled: boolean
  pressBackdropToClose: boolean
  panelStyle: StyleProp<ViewStyle>
  header: React.ReactNode
  body: React.ReactNode
  footer: React.ReactNode
  styles: ReturnType<typeof generateStyles>
  onRequestClose: () => void
}

function RnModalSheetInner({
  visible,
  dialog,
  panDownEnabled,
  pressBackdropToClose,
  panelStyle,
  header,
  body,
  footer,
  styles,
  onRequestClose,
}: RnModalSheetProps) {
  const translateY = useSharedValue(0)
  const backdropOpacity = useSharedValue(1)

  useEffect(() => {
    if (!visible) {
      return
    }
    translateY.value = 0
    backdropOpacity.value = 1
  }, [backdropOpacity, translateY, visible])

  const finishDismiss = useCallback(() => {
    onRequestClose()
  }, [onRequestClose])

  const panGesture = useMemo(() => {
    const pan = Gesture.Pan()
      .enabled(panDownEnabled)
      .activeOffsetY(8)
      .failOffsetX([-24, 24])
      .onUpdate((event) => {
        const nextY = Math.max(0, event.translationY)
        translateY.value = nextY
        backdropOpacity.value = interpolate(
          nextY,
          [0, SHEET_OFFSCREEN_Y * 0.5],
          [1, 0.35],
          Extrapolation.CLAMP,
        )
      })
      .onEnd((event) => {
        const shouldDismiss =
          event.translationY > DISMISS_TRANSLATION_Y || event.velocityY > DISMISS_VELOCITY_Y
        if (shouldDismiss) {
          backdropOpacity.value = withTiming(0, { duration: 180 })
          translateY.value = withTiming(SHEET_OFFSCREEN_Y, { duration: 200 }, (finished) => {
            if (finished) {
              runOnJS(finishDismiss)()
            }
          })
          return
        }
        translateY.value = withSpring(0, { damping: 22, stiffness: 220 })
        backdropOpacity.value = withTiming(1, { duration: 160 })
      })
    return pan
  }, [backdropOpacity, finishDismiss, panDownEnabled, translateY])

  const panelAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }))

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }))

  const handleBackdropPress = useCallback(() => {
    if (pressBackdropToClose) {
      onRequestClose()
    }
  }, [onRequestClose, pressBackdropToClose])

  return (
    <Modal
      supportedOrientations={MODAL_ORIENTATIONS}
      visible={visible}
      transparent
      onRequestClose={onRequestClose}
      animationType="none"
    >
      {/*
        Popovers (date picker, dropdown) portal to the "root" host, which sits under this Modal:
        a local "root" host keeps them above the sheet that opened them.
      */}
      <PortalProvider shouldAddRootHost={false}>
        <GestureHandlerRootView style={styles.gestureRoot}>
          <View style={dialog ? styles.dialogOverlay : styles.webSheetOverlay}>
            <Pressable style={styles.backdropHit} onPress={handleBackdropPress}>
              <Animated.View style={[styles.backdropFill, backdropAnimatedStyle]} />
            </Pressable>
            <Animated.View style={[panelStyle, panelAnimatedStyle]}>
              <Pressable style={styles.panelInner} onPress={ignorePanelPress}>
                <GestureDetector gesture={panGesture}>
                  <Animated.View style={styles.dragHandleHit}>
                    {!dialog && (panDownEnabled || isAndroid) ? (
                      <View style={styles.handle} />
                    ) : null}
                    <View style={styles.dragRegion}>{header}</View>
                  </Animated.View>
                </GestureDetector>
                {body}
                {footer}
              </Pressable>
            </Animated.View>
          </View>
        </GestureHandlerRootView>
        <PortalHost name="root" />
      </PortalProvider>
    </Modal>
  )
}

const RnModalSheet = memo(RnModalSheetInner)

const MyBottomSheet = forwardRef<MyBottomSheetRef, MyBottomSheetProps>(
  (
    {
      title,
      showClose = false,
      onClosed,
      header,
      footer,
      pressBackdropToClose = true,
      children,
      contentContainerStyle,
      enablePanDownToClose = true,
      onDismiss,
      style,
      backgroundStyle,
      useScrollView = true,
      enableDynamicSizing,
      snapPoints,
      visible: visibleProp,
      onClose: onCloseProp,
      index,
      onChange,
      desktopPresentation = 'sheet',
    },
    ref,
  ) => {
    const { t } = useTranslation()
    const { getColor, insets } = useTheme()
    const bottomSheetRef = useRef<BottomSheetModal>(null)
    const styles = useThemedStyles(generateStyles)
    const isMobileSize = useIsMobileSize()
    const keyboardHeight = useKeyboardHeight()
    const { width: windowWidth, height: windowHeight } = useWindowDimensions()
    /**
     * Native mobile (iOS SwiftUI / Android Material3): BottomSheetModal.
     * Web / Expo Go on wide Android: RN `Modal` — Material3 caps sheet at 640dp and
     * Expo Go cannot apply our native `sheetMaxWidth` patch, so content gets clipped.
     * Dev/production builds use the patched full-width Compose sheet instead.
     */
    const androidExpoGoWideScreen =
      isExpoGo && isAndroid && windowWidth > ANDROID_MATERIAL_SHEET_MAX_WIDTH
    const useBottomSheet = isMobileSize && !isWeb && !androidExpoGoWideScreen
    /** Controlled mode: cha truyền visible — state nội bộ chỉ dùng khi không controlled (web desktop modal). */
    const [internalVisible, setInternalVisible] = useState(false)
    /** Theo dõi mở/đóng của nhánh Modal uncontrolled — guard để onClosed gọi đúng 1 lần, không đệ quy. */
    const modalOpenRef = useRef(false)

    /** Wide screens with `desktopPresentation="dialog"`: centred panel instead of a bottom sheet. */
    const asDialog = desktopPresentation === 'dialog' && !isMobileSize
    const panDownEnabled = enablePanDownToClose && pressBackdropToClose && !asDialog

    /** Native sheet is up: `hide()` on a sheet that is already closing rejects ("unable to find view"). */
    const nativeOpenRef = useRef(false)

    const presentNative = useCallback(() => {
      nativeOpenRef.current = true
      // A field left focused behind the sheet brings the keyboard back when the sheet closes.
      Keyboard.dismiss()
      bottomSheetRef.current?.present()
    }, [])

    const dismissNative = useCallback(() => {
      if (!nativeOpenRef.current) return
      nativeOpenRef.current = false
      bottomSheetRef.current?.dismiss()
    }, [])

    const open = useCallback(() => {
      if (useBottomSheet) {
        presentNative()
        return
      }
      if (visibleProp === undefined) {
        modalOpenRef.current = true
        setInternalVisible(true)
      }
    }, [presentNative, useBottomSheet, visibleProp])

    /** Nhánh Modal uncontrolled: tắt + báo onClosed/onDismiss như native `onDismiss` (chỉ khi đang mở). */
    const closeInternalModal = useCallback(() => {
      if (!modalOpenRef.current) return
      modalOpenRef.current = false
      setInternalVisible(false)
      onClosed?.()
      onDismiss?.()
    }, [onClosed, onDismiss])

    const close = useCallback(() => {
      if (useBottomSheet) {
        dismissNative()
        return
      }
      if (visibleProp === undefined) {
        closeInternalModal()
      }
    }, [closeInternalModal, dismissNative, useBottomSheet, visibleProp])

    /**
     * Đóng do TƯƠNG TÁC người dùng (X / backdrop / hệ thống) — báo cha qua onClose/onClosed.
     * Controlled mode: cha tự flip `visible`; internal mode: tự tắt.
     */
    const requestClose = useCallback(() => {
      if (useBottomSheet) {
        dismissNative()
        return
      }
      if (visibleProp !== undefined) {
        onCloseProp?.()
        return
      }
      closeInternalModal()
    }, [closeInternalModal, dismissNative, onCloseProp, useBottomSheet, visibleProp])

    useImperativeHandle(ref, () => ({ open, close }), [open, close])

    const handleDismiss = useCallback(() => {
      nativeOpenRef.current = false
      // Still `visible` for the owner: the sheet was closed by a swipe, the backdrop, X or a route
      // change. Without this the owner's state stays open and the sheet cannot be opened again.
      if (visibleProp) onCloseProp?.()
      onClosed?.()
      onDismiss?.()
    }, [onCloseProp, onClosed, onDismiss, visibleProp])

    /**
     * `padding: 0` đè lên `padding: '0 16px'` hard-code trong vaul (web polyfill của
     * @expo/ui bottom-sheet) — nếu không, header/content/footer bên trong luôn bị ăn
     * thêm 16px hai bên dù đã tự set padding riêng, border không sát rìa được.
     * Native bỏ qua field lạ trong backgroundStyle nên không ảnh hưởng iOS/Android.
     */
    const resolvedBackgroundStyle = useMemo(
      () => [
        { backgroundColor: getColor('fill/background/tertiary'), padding: 0 },
        backgroundStyle,
      ],
      [getColor, backgroundStyle],
    )

    const headerContent = useMemo(() => {
      if (header) return null
      if (!title) return null
      return (
        <MyView style={styles.header}>
          {showClose && <View style={styles.headerClose} />}
          <MyView style={styles.headerTitleWrap}>
            <MyText typography="subtitle" style={styles.headerTitle}>
              {title}
            </MyText>
          </MyView>
          {showClose && (
            <MyPressable
              style={styles.headerClose}
              onPress={requestClose}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
            >
              <MyIcon name="close" color="icon/active/primary" />
            </MyPressable>
          )}
        </MyView>
      )
    }, [
      header,
      title,
      showClose,
      requestClose,
      t,
      styles.header,
      styles.headerClose,
      styles.headerTitleWrap,
      styles.headerTitle,
    ])

    const footerNode = footer ? <MyView style={styles.footer}>{footer}</MyView> : null

    // Đồng bộ controlled visible cho bottom sheet (mobile)
    React.useEffect(() => {
      if (!useBottomSheet || visibleProp === undefined) return
      if (visibleProp) presentNative()
      else dismissNative()
    }, [dismissNative, presentNative, useBottomSheet, visibleProp])

    // A push or deep link can change the screen while a sheet is open. The sheet floats above every
    // screen, so close it instead of leaving it over a page it does not belong to.
    const pathname = usePathname()
    const pathnameRef = useRef(pathname)
    React.useEffect(() => {
      if (pathnameRef.current === pathname) return
      pathnameRef.current = pathname
      if (visibleProp !== false) requestClose()
    }, [pathname, requestClose, visibleProp])

    if (!useBottomSheet) {
      /** Mobile responsive: neo đáy; có snapPoints → height cố định (footer luôn sát đáy panel). */
      const windowHeight = Dimensions.get('window').height
      const maxHeightPct = Number(String(snapPoints?.[0] ?? '85%').replace('%', ''))
      const maxHeight: DimensionValue = `${maxHeightPct}%`
      const hasFixedHeight = Boolean(snapPoints?.length)
      const panelStyle: StyleProp<ViewStyle> = [
        asDialog ? styles.dialogPanel : styles.webSheetPanel,
        hasFixedHeight
          ? { height: Math.round((windowHeight * maxHeightPct) / 100) }
          : { maxHeight },
      ]
      const isOpen = visibleProp ?? internalVisible
      const body = useScrollView ? (
        <ScrollView
          style={hasFixedHeight ? styles.webSheetScrollFixed : styles.webSheetScroll}
          contentContainerStyle={[styles.content, contentContainerStyle]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustContentInsets={false}
          automaticallyAdjustsScrollIndicatorInsets={false}
          contentInsetAdjustmentBehavior="never"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, contentContainerStyle]}>{children}</View>
      )

      return (
        <RnModalSheet
          visible={isOpen}
          dialog={asDialog}
          panDownEnabled={panDownEnabled}
          pressBackdropToClose={pressBackdropToClose}
          panelStyle={panelStyle}
          header={header ?? headerContent}
          body={body}
          footer={
            footer ? (
              <MyView style={asDialog ? styles.dialogFooter : styles.modalFooter}>{footer}</MyView>
            ) : null
          }
          styles={styles}
          onRequestClose={requestClose}
        />
      )
    }

    const fitsContent = enableDynamicSizing ?? !snapPoints
    const sheetBody = useScrollView ? (
      <>
        <BottomSheetScrollView
          style={[
            styles.nativeScroll,
            // The system lifts the sheet above the keyboard and the padding below grows the content.
            // Uncapped, the Android sheet drew its title under the status bar, and a content-sized
            // iOS sheet overflowed the space left and cut its title and close button in half.
            (isAndroid || fitsContent) && keyboardHeight > 0
              ? {
                  maxHeight:
                    windowHeight -
                    keyboardHeight -
                    (insets.top ?? 0) -
                    NATIVE_SHEET_HEADER_ALLOWANCE -
                    (footerNode ? NATIVE_SHEET_FOOTER_ALLOWANCE : 0),
                }
              : null,
          ]}
          contentContainerStyle={[
            styles.content,
            contentContainerStyle,
            // Native sheet does not shrink for the keyboard: pad the end so the last buttons can scroll above it.
            keyboardHeight > 0 ? { paddingBottom: keyboardHeight } : null,
          ]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustContentInsets={false}
          automaticallyAdjustsScrollIndicatorInsets={false}
          contentInsetAdjustmentBehavior="never"
        >
          {children}
        </BottomSheetScrollView>
        {footerNode}
      </>
    ) : (
      <>
        <View style={[styles.content, contentContainerStyle]}>{children}</View>
        {footerNode}
      </>
    )

    return (
      <BottomSheetModal
        ref={bottomSheetRef}
        onDismiss={handleDismiss}
        enablePanDownToClose={panDownEnabled}
        style={[style, styles.sheet]}
        backgroundStyle={resolvedBackgroundStyle}
        enableDynamicSizing={fitsContent}
        snapPoints={snapPoints}
        index={index}
        onChange={onChange}
      >
        {header ?? headerContent}
        {sheetBody}
      </BottomSheetModal>
    )
  },
)

MyBottomSheet.displayName = 'MyBottomSheet'

export default memo(MyBottomSheet)
