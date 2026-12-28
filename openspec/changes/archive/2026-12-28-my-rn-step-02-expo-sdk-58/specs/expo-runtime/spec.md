## ADDED Requirements

### Requirement: Runtime khớp Expo SDK đang dùng
Project MUST chạy trên Expo SDK 58, với React, React Native và các native package đúng version mà SDK đó chỉ định.

#### Scenario: Version được align
- **WHEN** chạy `npx expo install --check`
- **THEN** lệnh MUST báo mọi dependency đã đúng version

#### Scenario: Tài liệu ghi đúng SDK
- **WHEN** đọc `AGENTS.md` và `README.md`
- **THEN** nội dung MUST ghi đúng Expo SDK đang dùng

### Requirement: Kiểm tra sau khi nâng SDK
Sau khi nâng SDK, project MUST qua lint, typecheck, test, web export thật và build native của iOS và Android.

#### Scenario: Web export chạy được
- **WHEN** chạy `npx expo export --platform web`
- **THEN** lệnh MUST thành công và mọi route tĩnh MUST có file HTML

#### Scenario: Build Android release với R8
- **WHEN** build Android release với cấu hình mặc định của SDK
- **THEN** app MUST build được và mở được

### Requirement: Không dùng router toàn cục khi render
Component MUST dùng hook (`useCanGoBack()`, `useRouter()`) khi cần đọc trạng thái router lúc render.

#### Scenario: Header tính nút Back khi export
- **WHEN** `NavigationBarHeader` hoặc `WebsiteHeaderNav` được render lúc export web
- **THEN** component MUST không ném lỗi "imperative router is unavailable"

#### Scenario: Deep link khi app đang mở ở tab khác
- **WHEN** app đang ở Home và mở deep link vào một màn hình con của tab khác
- **THEN** header MUST hiện nút Back

### Requirement: Thẻ head có trong HTML tĩnh
Thẻ SEO mặc định của site và thẻ riêng của route public MUST có trong HTML đã export, không chờ JavaScript.

#### Scenario: Route có metadata riêng
- **WHEN** route export `generateMetadata()`
- **THEN** thẻ của route MUST thay thẻ mặc định trùng loại, không xuất hiện hai lần

#### Scenario: Trang 404
- **WHEN** đọc `+not-found.html` sau khi export
- **THEN** file MUST có title của trang 404 và `noindex`

### Requirement: Patch native Android phải có tác dụng
Expo module có patch code native Android MUST nằm trong `expo.autolinking.android.buildFromSource`.

#### Scenario: Patch của @expo/ui
- **WHEN** build Android
- **THEN** `expo-ui` MUST được build từ source, và bottom sheet MUST rộng hết màn hình trên máy rộng
