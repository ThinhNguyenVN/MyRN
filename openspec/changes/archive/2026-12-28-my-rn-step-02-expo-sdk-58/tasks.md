## 1. Nâng version

- [x] 1.1 `npx expo install 'expo@^58.0.0' --fix`, align các dev package theo SDK 58
- [x] 1.2 Tạo lại patch `@expo/ui` 58.2.1, thêm `expo-ui` vào `buildFromSource`
- [x] 1.3 `app.json`: tắt `asyncRoutes` trên web; `metro.config.js`: bỏ `inlineRequires`

## 2. Sửa code

- [x] 2.1 Type ref/style mới của React Native; `runWhenIdle` thay `InteractionManager`; `measureLayout`
- [x] 2.2 Expo Router: `usePreventRemove` + `repeat()`, `unstable_settings.anchor`, `useCanGoBack()` khi render
- [x] 2.3 SEO: thẻ head trong `+html.tsx`, `generateMetadata()`, `JsonLd` trong body
- [x] 2.5 Wheel iOS dựng từ `@expo/ui/swift-ui`, canh giữa
- [x] 2.4 Jest: resolver của Reanimated, transform FlashList

## 3. Tài liệu

- [x] 3.1 `CHANGELOG.md`, `AGENTS.md`, `README.md`, `.docs/seo-standard.md`, `.docs/product-kickoff.md`

## 4. Kiểm tra

- [x] 4.1 tsc, lint, jest, tokens, boundaries, chat-core, expo-doctor
- [x] 4.2 Web: so SDK 57 với SDK 58 trên mọi trang playground và các flow tương tác
- [x] 4.3 Android release (R8): build, mở app, test UI bị ảnh hưởng
- [x] 4.4 iOS simulator: build, mở app, test UI bị ảnh hưởng (Xcode 26.2 kèm một dòng sửa tạm trong `expo-modules-jsi`, không commit; cần build lại bằng Xcode 26.4+)
