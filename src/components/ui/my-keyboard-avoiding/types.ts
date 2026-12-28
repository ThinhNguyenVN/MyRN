import type {
  KeyboardAwareScrollViewProps,
  KeyboardAwareScrollViewRef,
} from 'react-native-keyboard-controller'
import type { ScrollViewInstance } from 'react-native'

export type MyKeyboardAvoidingScrollViewProps = KeyboardAwareScrollViewProps & {
  showToolbar?: boolean
}

export type MyKeyboardAvoidingScrollViewRef = ScrollViewInstance | KeyboardAwareScrollViewRef
