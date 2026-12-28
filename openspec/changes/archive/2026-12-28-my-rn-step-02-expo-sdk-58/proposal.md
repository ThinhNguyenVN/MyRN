## Why

my-rn đang ở Expo SDK 57 (React Native 0.86). SDK 58 là bản stable mới nhất; SDK 59 còn beta. Nâng template trước để tìm hết chỗ vỡ ở kit dùng chung, sau đó my-store và các product khác nâng theo `CHANGELOG.md`.

Thịnh duyệt (12/2026): lên SDK 58, làm MyRN trước, dùng script nâng cấp của Expo; các bản major không thuộc bộ Expo (zod 4, Firebase, i18next, ESLint 10...) tách PR riêng.

## What Changes

- Nâng Expo 58, React Native 0.88, React 19.3 và các native package theo bộ version Expo chỉ định.
- Sửa kit cho API đã bị gỡ hoặc đổi: `InteractionManager`, `UIManager.measureLayout`, type ref/style mới của React Native, `usePreventRemove`, `initialRouteName`, `router` toàn cục gọi khi render.
- SEO: thẻ `<head>` trong HTML tĩnh chuyển sang `+html.tsx` và `generateMetadata()`.
- Tạo lại patch `@expo/ui` cho Android và build module đó từ source để patch có tác dụng.
- Tắt `asyncRoutes` trên web để giữ cách tải trang như SDK 57.
- Thay capability `expo-sdk-57-runtime` (gắn cứng số version) bằng `expo-runtime`.

Không làm: đổi giao diện, bật tính năng mới của SDK 58, nâng các major ngoài bộ Expo.

## Capabilities

### New Capabilities

- `expo-runtime`: version runtime khớp Expo SDK, các bước kiểm tra sau khi nâng, và các ràng buộc của SDK 58 với kit. Thay cho `expo-sdk-57-runtime` (xoá khi archive).

## Impact

- Phải build lại app native (`expo prebuild --clean`), không phát hành qua OTA được.
- Product có code riêng dùng các API ở trên phải sửa theo `CHANGELOG.md`.
