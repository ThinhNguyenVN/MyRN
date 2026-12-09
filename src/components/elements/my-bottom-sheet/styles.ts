import { Radius } from '@/theme/radius'
import type { ThemeType } from '@/theme/theme-context'
import { StyleSheet } from 'react-native'
import { FontFamily } from '@/theme/fonts'

const HEADER_HEIGHT = 40
/** `desktopPresentation="dialog"`: wide enough for a list row with a name and a detail line. */
const DIALOG_MAX_WIDTH = 560
/** Material3 `ModalBottomSheet` default `sheetMaxWidth` (640.dp). */
export const ANDROID_MATERIAL_SHEET_MAX_WIDTH = 640
/** Drag handle + title row above the native sheet's scroll body (dp). */
export const NATIVE_SHEET_HEADER_ALLOWANCE = 112
/** Sticky footer (one button row) under the native sheet's scroll body (dp). */
export const NATIVE_SHEET_FOOTER_ALLOWANCE = 72

export const generateStyles = (theme: ThemeType) => {
  const { getColor, getSpacing, insets } = theme
  return StyleSheet.create({
    sheet: {
      borderTopLeftRadius: Radius.medium,
      borderTopRightRadius: Radius.medium,
    },
    /** `desktopPresentation="dialog"`: panel in the middle, the backdrop is the sheet's. */
    dialogOverlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: getSpacing('x6'),
    },
    dialogPanel: {
      width: '100%',
      maxWidth: DIALOG_MAX_WIDTH,
      borderRadius: Radius.large,
      backgroundColor: getColor('fill/background/tertiary'),
      overflow: 'hidden',
    },
    /** Lets the body shrink inside the panel's max height, so a long body scrolls and the footer stays. */
    panelInner: {
      flexGrow: 1,
      flexShrink: 1,
      minHeight: 0,
    },
    dialogFooter: {
      padding: getSpacing('x4'),
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: getColor('border/inactive/tertiary'),
    },
    /** Web mobile-responsive: bottom sheet Android-like — neo đáy, full-width, cap chiều cao. */
    // theme-exempt: modal backdrop scrim stays the same dark tint in both themes.
    webSheetOverlay: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    gestureRoot: {
      flex: 1,
    },
    backdropHit: {
      ...StyleSheet.absoluteFill,
    },
    // theme-exempt: modal backdrop scrim stays the same dark tint in both themes.
    backdropFill: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
    },
    webSheetPanel: {
      width: '100%',
      borderTopLeftRadius: Radius.large,
      borderTopRightRadius: Radius.large,
      backgroundColor: getColor('fill/background/tertiary'),
      overflow: 'hidden',
    },
    handle: {
      alignSelf: 'center',
      width: 36,
      height: 4,
      marginTop: getSpacing('x2'),
      marginBottom: getSpacing('x1'),
      borderRadius: Radius.full,
      backgroundColor: getColor('border/inactive/primary'),
    },
    /** Full-width strip (handle + title) — pan-to-dismiss without stealing list scroll. */
    dragHandleHit: {
      width: '100%',
    },
    /** Larger hit target above the scroll body for pan-to-dismiss. */
    dragRegion: {
      minHeight: HEADER_HEIGHT,
    },
    /** Co theo content nhưng bị giới hạn bởi maxHeight của panel → scroll bên trong. */
    webSheetScroll: {
      flexGrow: 0,
      flexShrink: 1,
    },
    nativeScroll: {
      flexGrow: 0,
    },
    /** Panel height cố định: body chiếm phần còn lại → footer luôn neo đáy. */
    webSheetScrollFixed: {
      flex: 1,
      minHeight: 0,
    },
    header: {
      height: HEADER_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: getSpacing('x4'),
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: getColor('border/inactive/tertiary'),
    },
    headerTitleWrap: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 16,
      fontFamily: FontFamily.medium,
      color: getColor('text/active/primary'),
    },
    headerClose: {
      width: 24,
      height: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      padding: getSpacing('x4'),
    },
    /**
     * Native BottomSheetModal (SwiftUI `.sheet` / Android ModalBottomSheet) đã tự chừa
     * safe-area đáy cho nội dung — paddingBottom ở đây chỉ nên là khoảng thở thêm nhỏ,
     * không phải full x4 (sẽ bị cộng dồn với inset OS tự thêm, ra khoảng trống quá lớn).
     */
    footer: {
      paddingHorizontal: getSpacing('x4'),
      paddingTop: getSpacing('x4'),
      paddingBottom: (insets.bottom || 0) >= getSpacing('x4') ? 0 : getSpacing('x4'),
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: getColor('border/inactive/tertiary'),
    },
    modalFooter: {
      padding: getSpacing('x4'),
      paddingBottom: insets.bottom || getSpacing('x4'),
    },
  })
}
