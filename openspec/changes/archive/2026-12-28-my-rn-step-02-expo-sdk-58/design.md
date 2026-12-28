## Quyết định

1. **SDK 58, không phải 59**: 59 còn beta.
2. **Giữ `~` như `expo install` ghi** thay cho quy định pin cứng của spec cũ: `package.json` trên `main` đã dùng `~` từ trước, và `expo install --check` kiểm tra theo khoảng này. `yarn.lock` vẫn khoá version cụ thể.
3. **`asyncRoutes: false` trên web**: SDK 58 mặc định tách chunk theo route. Tab đang mở sẽ lỗi khi deploy mới xoá chunk cũ. Muốn bật thì cần đổi cách deploy, để change khác.
4. **`expo-ui` build từ source trên Android**: Gradle dùng AAR build sẵn và bỏ qua patch source mà không báo gì.
5. **`runWhenIdle`** thay `InteractionManager.runAfterInteractions` (đã bị gỡ): `requestIdleCallback`, có timeout.
6. **`useCanGoBack()` thay `router.canGoBack()` khi render**: từ SDK 58 `router` ném lỗi trước lần render đầu (hỏng web export), và giá trị đọc khi render có thể cũ (mất nút Back sau deep link).
7. **Thẻ của trang 404 nằm ở `+html.tsx`**: Expo Router không gọi `generateMetadata()` cho `+not-found`.
8. **Bỏ `inlineRequires` trong `metro.config.js`**: là workaround cho lỗi Worklets đã sửa ở upstream. Giữ lại thì Android release crash khi mở, vì gesture-handler 3.3.0 mount root view trước khi native module được nạp (upstream #4523).
9. **Wheel iOS dựng từ `@expo/ui/swift-ui`**: `Host` của SDK 58 mặc định canh góc trên trái làm wheel lệch, và `community/picker` không cho truyền `alignment`.
