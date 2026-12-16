# Shared UI catalog (product kit)

Use this file when implementing production screens so AI/humans pick existing `My*` / shared UI instead of inventing one-off layouts.

Learn props and visuals from `playground`. Learn production wiring from `src/features/todo` (list async states + `MyCard` rows).

For architecture/theme rules, still follow `ui-theme-standard.md` and `coding-conventions.md`.

Reusable kit invented in a product must be backported here — see `platform-kit-sync.md`.

## Decision table (prefer these first)

| Need | Use | Do not invent |
|------|-----|---------------|
| List / settings row surface | `MyCard` | One-off card StyleSheet / raw `Pressable` + shadow |
| Form/settings section (soft elevation, optional title) | `MySectionCard` | Feature-local `*-section-card.tsx` copy + duplicated `sectionSurface`/`sectionBody` styles |
| Section separator | `MyDivider` | Hardcoded `borderBottomWidth` / hex borders |
| Search field | `MySearchInput` | Manual search icon + clear on `MyTextInput` |
| Header search that expands | `ExpandableSearch` (`components/ui/expandable-search`) | Ad-hoc animated width + icon toggle |
| Floating add / primary action | `FloatingActionButton` (`components/ui/floating-action-button`) | Absolute `MyButton.Icon` one-offs |
| List row: thumb + title + subtitle + trailing | `MediaListRow` (`components/ui/media-list-row`) | One-off product/order row layouts |
| Desktop page header (title + back + actions) | `WebsiteHeader` (`components/ui/website-header`) | One-off private header chrome |
| Multi-step wizard indicator | `Stepper` (`components/ui/stepper`) | Custom step circles / progress rows |
| One-time code (OTP / SMS code) entry | `OtpCodeInput` (`components/ui/otp-code-input`) + `useCountdown` for the resend timer | One `TextInput` per digit (breaks paste and SMS autofill) |
| List pagination controls | `Pagination` (`components/ui/pagination`) | Ad-hoc prev/next + page buttons |
| Web table (panel + horizontal scroll + pagination + responsive column-hiding; `onRowPress` + `getRowAccessibilityLabel` for clickable rows, `fitWidth` to truncate instead of scrolling) | `MyTable` (`components/ui/my-table`) | Re-implementing `MySurface` panel + `ScrollView horizontal` + `onLayout` width probe + `Pagination` per feature |
| Initial list/page loading | `MySkeleton` | Ad-hoc gray boxes / spinner-only blank screen when skeleton fits |
| Empty list / empty filter | `MyEmptyState` | Blank `View` or title-only without shared empty |
| Fetch failure + retry | `MyErrorState` | Inline error text without retry affordance |
| Boolean on/off | `MySwitch` | RN `Switch` / ad-hoc thumb |
| Labeled 2+ value pill (Vi\|En, period, …) | `MySegment` | One-off `locale-switcher` / restyling `MyTabSwitcher` for chrome |
| App language (Vi\|En) | `AppLocaleSwitch` (`@/i18n/app-locale-switch`) | Feature-local locale switcher / re-init i18n by hand |
| Boolean / checkbox / radio in `MyForm` | `MyFormCheckbox` | `MyCheckbox` + `Controller` ad-hoc in new screens |
| Form body scroll (native keyboard) | `MyKeyboardAvoiding.ScrollView` | Raw `ScrollView` / `KeyboardAvoidingView` around form fields |
| Ask before leaving a form with unsaved changes | `<UnsavedChangesGuard />` (`@/components/form`, inside `MyForm`) / `useUnsavedChangesGuard`; `unsavedChanges.allowLeave()` after save, `confirmLeave()` before lateral `router.push` | Feature-local `beforeRemove` listeners (miss web back/forward, sidebar, tab close) |
| Initial list loading (page-level) | `LoadingPlaceholder` (`components/ui/loading-placeholder`) | Ad-hoc `MySkeleton` wrappers per screen |
| Image carousel + fullscreen preview | `ImageSlider` + `ImagePreview` | Custom pager/zoom unless kit cannot support the case |
| Pick image from library or camera (web/iOS/Android) | `pickImage` / `pickImageFromCamera` / `buildImageFormData` (`components/ui/image-picker`) | Ad-hoc `<input type="file">` / Files document picker for photos |
| Image dropzone + preview + clear (square thumbnail, or `ImageThumbnailRow` with a text column) | `ImagePickerField` / `ImageThumbnailRow` (`components/ui/image-picker`) | Feature-only upload boxes that reimplement dashed dropzone UI |
| Filter field: checkbox list for 1–2 options, dropdown from 3 (single or multi) | `FilterChoiceField` (`components/ui/filter-choice-field`) | Hand-rolled checkbox groups per filter sheet |
| Edge nav drawer (hamburger menu) | `DrawerMenu` | Ad-hoc `Modal` + absolute panel |
| Native full-screen picker / filter | `NativeFullscreenModal` | Feature-local `Modal` with one-off iOS/Android padding |
| Status / tag color | `MyTag` | One-off badge StyleSheets / `MyChip` for status |
| App rail (web) | `SideBar` (`card` \| `flush`, icons, header/footer) | One-off left nav View |
| Long list / picker in a panel (sheet on mobile, centred dialog on desktop) | `MyBottomSheet` with `desktopPresentation="dialog"` | `TriggerModal` popover for a long list (runs out of room); a feature-local centred `Modal` |
| List filter menu (mobile sheet + desktop popover) | `MyBottomSheet` (mobile) + `TriggerModal` (desktop), Clear/Apply through `footer` prop | Rendering Clear/Apply inside the scrollable panel; `useScrollView={false}` + custom `contentContainerStyle` as a footer-spacing workaround |
| Bottom tabs (pill active) | `useTabBar` / `TabBarButton` | Raw `tabBarButton` + default RN border/elevation |
| Raised action in the middle of the bottom tabs (not a tab) | `useTabBar({ centerAction })` + a redirect route of the same `id` under the Tabs layout | Absolute button drawn over `BottomTabBar` / a fake tab screen |
| In-page tab switcher (2+ content panes, animated slide) | `MyTabSwitcher` (`components/ui/my-tab-switcher`) | Ad-hoc `useState` + conditional render without transition |
| Form sticky footer (save + extras + amount) | `FormFooterBar` | One-off absolute footer rows |
| Order line (product / unit / qty / price) | `OrderFormLineEditor` | Feature-only line cards |
| Desktop table row overflow | `TableRowMoreMenu` | Ad-hoc `TriggerModal` per table |
| Client-side list paging | `useClientListPaging` | Per-feature page/load-more state |
| Grouped nav rows in a card (settings/profile-style) | `MenuListCard` (`components/ui/menu-list-card`) | One-off row list with hand-rolled dividers/chevrons |
| Avatar-triggered popover menu (e.g. header profile action) | `ProfileMenuButton` (`components/ui/profile-menu-button`) | Ad-hoc `TriggerModal` + avatar wiring per screen |
| Marketing/landing hero with slide transition | `HeroCarousel` + `HeroBackground` (`components/ui/carousel`) | Feature-local carousel + manual crossfade `Animated.Image` |
| Testimonial / review carousel | `TestimonialsCarousel` (`components/ui/carousel`) | One-off card + `useState` index per landing feature |
| Sliding dot indicator (any carousel) | `CarouselDots` (`components/ui/carousel`) | Inline `onPress={() => setIndex(i)}` per dot (violates `no-inline-render-handlers`) |
| Floating contact buttons (call/email/chat stack) | `FloatingContact` (`components/ui/floating-contact`) | Ad-hoc absolute `View` + per-button `Animated` pulse |
| Conversational / AI command-center UI (chat screen, streaming, options/confirmation/form/result messages) | `MyChat` (`components/ui/chat`) — open with a prompt or a focused composer via `pendingPrompt` / `focusComposerToken` | Ad-hoc chat screen per product, forking `MyList` for an inverted/streaming list, or a one-off `ChatMessage` shape per feature |
| Price list / plan purchase (plan cards, period switch, comparison, usage, bank transfer) | `PricingPlanCard`, `PlanComparisonTable`, `FeatureHighlights`, `UsageMeter`, `StatusSummaryCard`, `TransferDetails` (`components/ui/pricing`) + `MySegment` with `badge` for the period | Feature-local plan cards, hand-made progress bars, a separate `*-switcher` for month / year |

## Layout surfaces

### `MyDivider`

- Path: `@/components/elements/my-divider`
- Props: `orientation?: 'horizontal' \| 'vertical'` (default `horizontal`) + `ContainerStyleProps`
- Tokens: border/spacing via theme — do not hardcode border color
- Playground: `src/app/(public)/(tabs)/playground/divider.tsx`

### `MyCard`

- Path: `@/components/elements/my-card`
- Compose: `MySurface` + padding/radius; optional `onPress` → `MyPressable`
- Key props: `children`, `elevation?: ElevationToken \| 'none'`, `radius?`, `onPress?`, `disabled?` + `ContainerStyleProps`
- Prefer for list/settings rows; use `MySurface` directly when you only need elevation without card padding/press API
- Playground: `…/playground/card.tsx` (includes elevation cases: `none`, soft/hard)
- Canonical: `src/features/todo/screens/todo-list.view.tsx` (row surface)

### `MySectionCard`

- Path: `@/components/elements/my-section-card`
- Compose: `MySurface` (`elevation="soft/down/small"`, `fill/background/tertiary`) + padded `MyView` body + optional title
- Key props: `title?: string`, `children`, `radius?: RadiusType` (default `'large'`), `gap?: number` (default `getSpacing('x6')`)
- Use for a titled form/settings section card — do **not** re-create a local `*-section-card.tsx` per feature, that's exactly the duplication this component replaces
- If the ScrollView content wrapping a `MySectionCard` sits flush against its container's horizontal edges (no `paddingHorizontal` inside the `ScrollView`'s `contentContainerStyle`), the card's elevation shadow gets clipped left/right on web — `react-native-web`'s `ScrollView` sets `overflow-x: hidden`, so shadow needs padding *inside* the scroll content (not just on a wrapper outside the `ScrollView`) to have room to spread into

### `MyTag`

- Path: `@/components/elements/my-tag`
- Pill status label: `tone` `success` \| `neutral` \| `alert` \| `warning` \| `info`; `size` `default` \| `compact`
- Use for order/history/stock status — do not restyle `MyChip` or duplicate badge StyleSheets
- Playground: `…/playground/tag.tsx`

### `MySwitch`

- Path: `@/components/elements/my-switch`
- Boolean track: `value`, `onValueChange`, optional `label` / `isLeftLabel`
- Playground: `…/playground/switch.tsx`

### `MySegment`

- Path: `@/components/elements/my-segment`
- Sliding pill for **2 or more** labeled values (`options`, `value`, `onChange`, `size?: 'compact' \| 'default'`). Use for locale, period, billing, etc. Do not invent a feature-local `*-switcher`.
- An option can carry a short `badge` after its label (e.g. a saving `-17%`, soft success colours). The pill slides to the **measured** position and width of the selected option, so options of different widths line up.
- Playground: `…/playground/segment.tsx`

### `AppLocaleSwitch`

- Path: `@/i18n/app-locale-switch`
- Product-facing Vi\|En control on `MySegment`. Hydrate via `hydrateAppLocale()` in `useAppInit`; persist under `app.locale`. Device language wins until the user picks; `FALLBACK_LOCALE` (this template: `en`) for unsupported tags. Switcher order is fallback-first (`LOCALE_SWITCH_ORDER`).
- Wired compact on `WebsiteHeader`; reuse on a `MenuListCard` row via `trailing`.

## Navigation chrome

### `DrawerMenu`

- Path: `@/components/ui/drawer-menu`
- Edge panel with backdrop fade + slide; props: `visible`, `onClose`, `title`, `subtitle?`, `meta?`, `data`, `onSelected?`, `side?: 'left' \| 'right'` (default `left`), `width?`, `headerContent?`, `footer?`
- `DrawerProvider` / `useOpenDrawer` for hamburger → open drawer without product chrome
- Playground: `src/app/(public)/(tabs)/playground/drawer-menu.tsx`

### `NativeFullscreenModal`

- Path: `@/components/ui/native-fullscreen-modal`
- Native-only full-window picker chrome: iOS `presentationStyle` (`fullScreen` or `pageSheet`), Android full `Modal` + top inset
- Props: `visible`, `title`, `onClose`, `children`, `presentation?`, `onDismiss?`, `footer?`, `avoidKeyboard?`
- Used by `MyDropdownInput` (`pageSheet`) and mobile list filters (`fullScreen`)

### `SideBar`

- Path: `@/components/ui/side-bar`
- Sliding highlight nav list; `variant?: 'card' \| 'flush'`; optional `icon` / `iconFocused`, `header`, `footer`, `highlightColor`
- Collapse: `collapsed?` + optional `collapseProgress` SharedValue; width `SIDEBAR_COLLAPSED_WIDTH` (72). Section rows: `kind: 'section'`
- `SidebarCollapseToggle` — circular chevron chip for product rails (props: `collapsed`, `onPress`, `accessibilityLabel`)
- Auto-collapse helper: `BREAKPOINT_SIDEBAR_COMPACT` (1200) in `@/constants/dimensions`
- Item `emphasis?` (soft accent fill when not active) and `badge?` (pill after the label, fades with it when collapsed)
- `onSelected` may return `false` to keep the current highlight, or a function that runs after the pill starts moving (navigation)
- Used by playground layout rail (Chat row demos badge + emphasis); product flush rail for authenticated chrome (`PrivateSidebar` stays in the product)

### Filter menu (`MyBottomSheet` mobile + `TriggerModal` desktop)

Product pattern for a list filter that renders as a real bottom sheet on mobile and a positioned popover on desktop, sharing one panel + one actions component. No generic playground demo (product-specific fields) — this documents the contract, not a concrete screen.

- **`XxxFilterPanel`**: pure form fields only — no internal `ScrollView`, no internal Clear/Apply row, no `showActions` prop. `MyBottomSheet` already wraps `children` in a scrollable area (default `useScrollView={true}`) and `TriggerModal`'s content area does the same for the desktop popover — do not add a second scroller or override `contentContainerStyle`/`useScrollView` inside the panel.
- **`XxxFilterActions`** (exported alongside the panel): pure button-row layout only — `flexDirection: 'row', alignItems: 'center', width: '100%', gap`. No border, no padding, no background. The same component renders inside two different footer slots (`MyBottomSheet`'s `footer` prop and `TriggerModal`'s `footer` prop), and both slots already own their own border/padding — giving the buttons row its own chrome too just stacks/doubles it.
- **Wiring**: always pass Clear/Apply through the `footer` prop — `<MyBottomSheet footer={<XxxFilterActions .../>}>…</MyBottomSheet>` and `<TriggerModal footer={filterFooter}>…</TriggerModal>` — never as a sibling child or nested inside the panel. `MyBottomSheet` renders `footer` **outside** the scrollable content so it stays pinned to the bottom; nesting it inside the scroll means it scrolls away and can clip or double-render.

Two gotchas are already handled centrally inside `MyBottomSheet` — do not re-solve them per feature:

- **Web horizontal padding**: `@expo/ui`'s web bottom-sheet polyfill (`vaul`) hard-codes `padding: '0 16px'` on its outer wrapper. `MyBottomSheet` counters this with `padding: 0` in `resolvedBackgroundStyle` so header/content/footer borders reach the true left/right edges.
- **Native bottom safe-area**: the native sheet (SwiftUI `.sheet` / Android `ModalBottomSheet`) already reserves safe-area space at the bottom by itself. `MyBottomSheet`'s own `footer` style only adds a small extra cushion on top (skipped entirely once the OS inset already covers it) — do not add another `insets.bottom` in a feature's `filterActions` style, it will double-count and the footer ends up with too much bottom padding.

### `Tab bar` (`useTabBar` / `TabBarButton`)

- Path: `@/components/ui/tabbar`
- Pill active state, theme tokens, dark-mode border/elevation overrides for RN `BottomTabBar`
- `useTabBar({ items, openDrawer?, mobileOnly?, centerAction? })` → `renderTabBar`, `screenOptions`, `tabScreens`
- Pass `items: TabBarNavItem[]` (`id`, `labelKey`, `icon`, `iconFocused?`)
- Optional `centerAction` inserts a raised `TabBarCenterButton` in the middle. It is **not** a tab: pass `tabBarButton` from `tabScreens` onto `Tabs.Screen`, and add a placeholder route of the same `id` (a `Redirect` is enough)
- `mobileOnly: true` when desktop uses a sidebar instead of tabs
- `openDrawer` enables mobile header menu button
- Nested routes can hide the bar via pathname heuristics in `use-tab-bar` (e.g. create/edit screens)
- Sample wiring: `src/app/(public)/(tabs)/_layout.tsx`; playground: `…/playground/tab-bar.tsx`

### `MyTabSwitcher`

- Path: `@/components/ui/my-tab-switcher`
- In-page pill tab switcher with animated slide between panes (not a route-level tab bar — use `useTabBar` for that)
- Props: `tabs: MyTabItem<TId>[]` (`id`, `label`), `activeId`, `onChange`, `renderContent(id)`, `duration?` (default 220ms), `fillParent?` (default `true`), `containerStyle?`, `tabBarStyle?`
- `fillParent={false}` when nested in a page `ScrollView` so the switcher hugs content and iOS does not trap the pan
- Direction-aware: slides content in from the side matching tab order (right tab → slides in from right)
- Generic over `TId extends string` — pass a union of tab ids for type-safe `activeId`/`onChange`
- Playground: `…/playground/my-tab-switcher.tsx`

### `WebsiteHeader`

- Path: `@/components/ui/website-header`
- Desktop page header: title, optional back, compact `AppLocaleSwitch`, notifications + profile actions
- `right?` slot before the locale switch; `WebsiteHeaderNav` forwards stack `options.headerRight`
- Pair with `WebsiteHeaderNav` for stack header options; `useComingSoon` backs unwired actions
- Profile action: pass `profileMenuItems: ProfileMenuItem[]` (+ optional `avatarUri`) to render a `ProfileMenuButton` popover instead of the plain icon; omit both to keep the old `onProfilePress` icon-only behavior. Product-specific data (e.g. "what goes in the menu") stays in the product — don't hardwire a domain hook into this component.
- Playground: `…/playground/website-header.tsx`

### `PrivateStackHeader`

- Path: `@/components/ui/private-stack-header`
- Stack header that switches mobile `NavigationBarHeader` vs desktop `WebsiteHeaderNav`
- `usePrivateStackHeaders({ fallbackBackHref })` for list vs child screens + optional hamburger via `useOpenDrawer`
- Product wrappers (`PrivateDrawer` / `PrivateSidebar` with logo + nav) stay in the product

## List / async UI states

Wire in this order for list-first screens:

1. Initial load (no data yet) → `MySkeleton`
2. Fetch failed (no usable stale content) → `MyErrorState` + `onRetry`
3. Success but zero items → `MyEmptyState`
4. Success with items → list content (`MyList` + row UI)

Canonical reference: `todo-list.view.tsx` / `todo-list.container.tsx`.

### `MyList`

- Path: `@/components/ui/my-list`
- FlashList/FlatList wrapper with pull-to-refresh arc + optional scroll-to-hide binding (`useScrollToHideScrollBinding`). Chat transcripts use `MyChatList` instead (bottom-anchored, no pull-to-refresh).
- `PullToRefreshScrollView` — same refresh chrome for non-list `ScrollView` screens; scroll-to-hide is on for mobile-width layout (native **and** phone/tablet web). Nested flex parents need `minHeight: 0` so the list (not the page) scrolls.
- Playground: `…/playground/my-list`

### `ScrollToHide`

- Path: `@/components/ui/scroll-to-hide`
- Hide header/tab bar on scroll: `ScrollToHideProvider` + `ScrollToHideHeader` / `Footer`
- `useScrollToHideScrollBinding` — lists register without wrapping `ScrollToHideContent`
- Content slot uses `minHeight: 0` so nested flex children can scroll (needed on web)
- `ScrollToHideInset` — animated padding when header/footer is `position: absolute`

### `MySkeleton`

- Path: `@/components/elements/my-skeleton`
- Props: `preset?: 'listRow' \| 'textBlock' \| 'card'` (default `listRow`), `count?` (default `1`), `isLoading?` (default `true`)
- Example: `<MySkeleton preset="listRow" count={6} />`
- Playground: `…/playground/skeleton.tsx`

### `LoadingPlaceholder`

- Path: `@/components/ui/loading-placeholder`
- Thin page/list loading wrap around `MySkeleton` (`preset`, `count`)
- Prefer over repeating skeleton layout in each feature screen

### `MyEmptyState`

- Path: `@/components/elements/my-empty-state`
- Props: `title` (required), `subtitle?`, `actionLabel?` + `onActionPress?`
- Playground: `…/playground/empty-state.tsx`

### `MyErrorState`

- Path: `@/components/elements/my-error-state`
- Props: `message` (required), `title?`, `retryLabel?` (default `t('common.retry')`), `onRetry` (required)
- Playground: `…/playground/error-state.tsx`

## Search + form

### `MyTextInput`

- Path: `@/components/elements/my-text-input`
- `MyTextInput` alignment: there is no `textAlign` prop (RN ignores it as a `TextInput` prop); right-align a money field and its placeholder with `inputStyle={{ textAlign: 'right' }}`. `numberFormat={{ allowNegative: false }}` drops a typed `-` for amounts that cannot be negative.
- `amountSuggestions` (money fields only): renders `AmountSuggestions` (`@/components/ui/amount-suggestions`). Chips appear only while the field is focused and the user has changed the amount (`4` → "4 nghìn" … "4 triệu"; `3000000` → "3 tỷ", "30 tỷ", up to 300 tỷ). A prefilled value stays quiet. Under 220px: no chips. Otherwise as many as fit on one line. Nothing above 300 tỷ, and nothing for a decimal or past 9 digits. Use the same component directly when the field is not a `MyTextInput` (pass `maxCount` from `amountSuggestionLimit`). Playground: `…/playground/text-input.tsx`.

### `MySearchInput`

- Path: `@/components/elements/my-search-input`
- Thin preset on `MyTextInput`: search icon, clear when non-empty, `returnKeyType="search"`; remaining props forward
- Playground: `…/playground/search-input.tsx`

### `MyDropdownInput`

- Path: `@/components/elements/my-dropdown-input`
- Single/multi select; searchable list when options are long enough to scroll; Vietnamese-insensitive filter
- `searchable={false}` skips search; `preferSheet` forces a native bottom sheet (~50%); `preferFullscreen` always uses `NativeFullscreenModal` (iOS `pageSheet`, Android full window + status-bar padding) and wins over `preferSheet`
- Optional `imageUrl` on options shows a thumb in the list (`undefined` hides the column; `null` uses placeholder)
- Form adapter: `MyFormDropdown` (`pickerTitle` for sheet heading)
- Playground: `…/playground/dropdown.tsx`

### `MyButton`

- Path: `@/components/elements/my-button`
- `width?: number | 'auto' | 'full'`; `text` optional (icon/content-only); `textColor?` when enabled
- Alert/dialog footers: prefer `width="auto"` so two actions share content width (avoid `width="full"` / `flex:1` in auto-height columns)

### `ExpandableSearch`

- Path: `@/components/ui/expandable-search`
- Collapsed icon → animated expanded `MySearchInput`; controlled `expanded` / `onExpandedChange`
- Playground: `…/playground/expandable-search.tsx`

### `MyDropdownInput` remote mode

- Server-searched pickers: pass `onSearchChange` (debounced inside the kit, client filtering off), `onEndReached` + `hasMore` + `loadingMore` (infinite scroll, "Load more" row), and `selectedOptions` so a saved value keeps its label when it is not on the loaded page.
- Wire it from any paged query in the product (e.g. a `useRemoteOptions()` hook returning these props).
- Playground: remote demo at the end of `…/playground/dropdown.tsx`

### `MyDropdownInput` quick-create

- Pass `onCreateOption(name) => Promise<DropdownOption | null>`: when the search text matches no option, the list shows a "Create “name”" row (and an "empty, type a name" hint when there are no options). The returned option is selected and remembered for the trigger label; `null` = creation failed (the product shows its own error; nothing is selected).
- The row waits until the typed text was searched: remote mode passes `searchedQuery` (what the hook last requested) and `fetching` so a stale list never lets the user create a duplicate. A second tap while creating is ignored.
- Gate it by permission in the product (pass `undefined` when the user cannot create). Playground: quick-create demo in `…/playground/dropdown.tsx`

### `Confirmation.prompt` (dialog with a text input)

- `Confirmation.prompt({ title, message, confirmText, input: { title, placeholder, maxLength, multiline } })` → trimmed text (`''` allowed) when confirmed, `null` when dismissed. Built on the `MyAlert` `children` slot.
- Typical use: optional reason before a destructive action. Playground: `…/playground/toast.tsx`

### `MyFormCheckbox`

- Path: `@/components/form` (or `@/components/form/adapters`)
- Bind via `name` like other `MyForm*` adapters; supports `MyCheckbox` `type` (`checkbox` / `radio`)
- Prefer over wiring `MyCheckbox` + RHF manually in new form screens
- Playground: form demo includes checkbox field (`…/playground/form.tsx`); element-only: `…/playground/checkbox.tsx`

## Keyboard avoiding (form scroll)

### `MyKeyboardAvoiding.ScrollView`

- Path: `@/components/ui/my-keyboard-avoiding`
- Wrap the **form field scroll** on native so the focused `MyTextInput` / `MyFormTextInput` stays above the software keyboard. Kit falls back to `ScrollView` on web.
- Canonical: login (`login-screen.container.tsx`), todo form. Playground: `…/playground/form.tsx`, `…/playground/text-input.tsx`.
- `KeyboardProvider` lives once in `src/app/_layout.tsx` — do not nest another provider in the screen.
- **Do not wrap:** header / chrome search (`ExpandableSearch`), list-toolbar `MySearchInput` at the top of a list (not covered by the keyboard).
- **Bottom sheet:** keep `useBottomSheetTextInput` on `MyTextInput`; do not replace the sheet scroller with `MyKeyboardAvoiding.ScrollView`. The native `MyBottomSheet` scroll body already pads its end by the keyboard height (`useKeyboardHeight` from `@/hooks/use-keyboard-height`) and, on Android, caps its height so the title stays below the status bar. The RN `Modal` sheet (web, and native when it is not the OS sheet) hosts its own `root` portal, so a date picker or dropdown opened from that sheet draws above it.
- Sticky form footers stay **outside** the avoiding scroll. Horizontal table scrolls stay RN `ScrollView`.
- `KeyboardToolbar` (prev/next/done) MUST sit flush on the software keyboard. If the screen has a sticky footer, render `MyKeyboardAvoiding.Toolbar` as the **last child of the full-screen root** (sibling of footer) — not inside the field `ScrollView` (`showToolbar` only when that scroll already fills the window, e.g. login). Do **not** portal the toolbar.

### `Stepper`

- Path: `@/components/ui/stepper`
- Multi-step indicator; `steps`, `activeStep`, optional `maxReached` / `allowJump` / `onStepPress`
- Playground: `…/playground/stepper.tsx`

### `OtpCodeInput`

- Path: `@/components/ui/otp-code-input`
- One hidden `TextInput` under `length` (default 6) display cells: typing, paste (`"123 456"` too) and SMS autofill (iOS `oneTimeCode`, Android `sms-otp`, web `one-time-code`) land in the same field
- Controlled: `value` / `onChangeText` (digits only); `onComplete(code)` fires once `length` digits are in; `error`, `disabled`, `autoFocus` (default true, re-focuses when re-enabled)
- `ref` handle: `focus()`, `shake()` (skipped when the OS asks for reduced motion) — e.g. after a wrong code
- Resend timer: `useCountdown(targetAt)` + `formatCountdown` (`@/hooks/use-countdown`) — absolute time, stays right after the app was in the background
- Playground: `…/playground/otp-code-input.tsx`

### `Pagination`

- Path: `@/components/ui/pagination`
- Prev / next + page buttons with summary copy from `pagination.*` i18n
- Playground: `…/playground/pagination.tsx`

### `MyTable` (web list table shell)

- Path: `@/components/ui/my-table`
- Shell + column geometry: `MySurface` panel + horizontal `ScrollView` + width probe (`onLayout`) + `Pagination` footer + `tableRow`/`tableHeader` chrome — **and** the width/alignment/spacing of every column. A product only owns *content*: what a header/cell renders (thumbnail, badge, action button, colored text) — never its width, alignment, or the gap around it. This split exists specifically so a header's style and a row's style can't hand-drift apart from each other.
- Key props: `data`, `keyExtractor`, `resolveColumns: (width, previous) => Columns`, `fallbackWidth` (pass `useWindowWidth()`), `columns: MyTableColumn<Item, Columns>[]`, plus `Pagination` passthrough (`page`/`pageSize`/`total`/`onPrevPage`/`onNextPage`/`onPageChange`).
- `MyTableColumn<Item, Columns>` — one entry per column:
  - `key: string`
  - sizing: either `flex` + `minWidth` (proportional, most columns) or `width` (fixed px — quantity/price/actions columns)
  - `align?: 'left' | 'right' | 'center'` (default `'left'`) — turned into BOTH `alignItems` and `textAlign` on the cloned element, so it works whether the content is a `MyText` or a `MyView` wrapping a badge/button
  - `gapAfter?: number` — extra px of breathing room after this column; use when a right-aligned numeric column sits directly before a left-aligned one so the two don't crowd the shared row gap
  - `hideWhen?: (columns: Columns) => boolean` — column hides/shows together for header and row, from one place
  - `renderHeader: () => ReactElement`, `renderCell: (item: Item) => ReactElement` — **must return a single element** (a `MyText`/`MyView`/`MyPressable`, not a Fragment or string): `MyTable` clones it via `React.cloneElement` to inject the column's width/align/gap on top of whatever style the product already set (color, typography, an internal `flexDirection` for a compound cell like thumbnail+text stay fully product-owned)
  - Because `renderCell` is a plain function called during `MyTable`'s own render (not a component), it **cannot call hooks** — a product needing hook-derived data (e.g. a lookup built from an RTK Query result) must call that hook once in the screen component and close over the result.
- Responsive column-hiding: `resolveColumns` MUST use `resolveHysteresisVisible` (`@/utils/responsive-visibility`) per hideable column — never a single threshold for both hide/show directions, or width measured via `onLayout` can oscillate (real bug: hiding a column narrows the table enough to hide the browser scrollbar, which nudges the measured width back over the same threshold, showing the column again, repeating indefinitely). `MyTable` calls `useMeasuredTableColumns` (`@/hooks/use-measured-table-columns`) internally — a product never manages its own `onLayout`/`useState` for this.
- A table with nothing to hide passes a trivial `resolveColumns={() => ({})}` (`Columns = Record<string, never>`).
- Convention: keep column definitions in a `<feature>-table-columns.tsx` file exporting a `use<Feature>TableColumns(...)` hook that returns `MyTableColumn[]` (built with `useMemo`) — the screen component just calls it and passes the result to `<MyTable columns={...} .../>`.
- Playground: `…/playground/my-table.tsx`
- Does **not** replace mobile card lists — web only (`useIsMobileSize()` false branch)

## Media (slider + preview + pick)

### `ImageSlider`

- Path: `@/components/ui/image-slider`
- Product carousel; opens fullscreen preview when configured by call site
- Playground: `…/playground/image-slider.tsx`

### `ImagePreview`

- Path: `@/components/ui/image-preview`
- Fullscreen gallery over `images[]`: pager slide, double-tap/pinch zoom, pan when zoomed
- Do not use `MyImage` inside fullscreen preview (square aspect) — preview path is built for contain
- While zoomed, pager swipe is disabled
- Key props: `images`, `activeIndex`, `visible`, `label`, `onClose`, `onIndexChange`

### `ImagePickerField` / `pickImage`

- Path: `@/components/ui/image-picker`
- `pickImage` (library) / `pickImageFromCamera` (native camera) + `buildImageFormData` for the pick + multipart; `ImagePickerField` for dropzone UI (web drag-drop)
- Native (iOS/Android): tapping the field opens a `MyBottomSheet` to choose Take Photo vs Choose from Library, then routes through the same `onImagePicked`/`onPickError`/`pickOptions` props already used for web drag-drop — no extra wiring needed by feature callers. Web is unchanged (`onPick` opens the browser file picker directly, no camera option)
- `readOnly` — preview only (no pick, drop, or clear)
- `ImageThumbnailRow` — `ImagePickerFieldProps` + `title` / `hint` (format, size) / `note` (e.g. "optional") in a text column beside the thumbnail; the row shows `errorMessage`. Same layout on mobile and desktop, so every upload section looks alike
- `shape?: 'square' | 'circle'` — `square` (default) is a fixed square thumbnail, `size` px per edge (default `DEFAULT_PICKER_SIZE`, 120); `circle` is a fixed-size (`AVATAR_PICKER_SIZE`, 140) centered avatar dropzone with an icon-only empty state (no title/hint — not enough room)
- Playground: `…/playground/image-picker.tsx`

### `MediaListRow`

- Path: `@/components/ui/media-list-row`
- Thumb + title + subtitle + optional trailing for list rows
- Playground: `…/playground/media-list-row.tsx`

### `MenuListCard`

- Path: `@/components/ui/menu-list-card`
- One or more icon + label + chevron rows grouped in a single card — settings/profile-style nav lists
- Props: `items: MenuListItem[]` (`key`, `icon`, `label`, optional `onPress`, optional `trailing` which replaces the chevron), optional `title?` (label above the card), `showChevron?` (default `true`; only on rows that have `onPress` and no `trailing`)
- Playground: `…/playground/menu-list-card.tsx`

### `FloatingActionButton`

- Path: `@/components/ui/floating-action-button`
- Docked bottom-right `MyButton.Icon`; optional `bottomOffset` above tab bar
- Playground: `…/playground/floating-action-button.tsx`

### `FormFooterBar`

- Path: `@/components/ui/form-footer-bar`
- Sticky footer: amount bar fills the content column (`FORM_PAGE_MAX_WIDTH`), CTA on the right; optional `right` slot on the amount bar (e.g. a switch). Mobile overflow via More sheet
- Wizard mode when `onNext` is passed (stacked amount + back/next)
- Playground: `…/playground/form-footer-bar.tsx`

### `OrderFormLineEditor`

- Path: `@/components/ui/order-form-line`
- Shared order line: product dropdown (+ thumb), unit (`searchable={false}` + `preferSheet`), qty, unit price, note, remove
- Bind `items.${index}.*` in `MyForm`; pass generic `products: { id, unit_id? }[]`
- Playground: `…/playground/order-form-line.tsx`

### `TableRowMoreMenu`

- Path: `@/components/ui/table-row-more-menu`
- Ellipsis trigger + `TriggerModal` panel of full-width `MyButton` actions
- Playground: `…/playground/table-row-more-menu.tsx`

### `ProfileMenuButton`

- Path: `@/components/ui/profile-menu-button`
- Avatar (falls back to a placeholder person icon when `avatarUri` is not set) trigger + `TriggerModal` panel of full-width `MyButton` actions — same shape as `TableRowMoreMenu` but sized/styled for a header avatar trigger
- Props: `items: ProfileMenuItem[]` (`key`, `text`, `icon`, `onPress`), `avatarUri?`, `displayName?` (when set, the panel opens with avatar + name above the items), `accessibilityLabel`
- Used by `WebsiteHeader`'s `profileMenuItems` prop; can also be used standalone
- Playground: `…/playground/profile-menu-button.tsx`

### `HeroCarousel` / `HeroBackground`

- Path: `@/components/ui/carousel` (barrel), or `@/components/ui/carousel/hero-carousel` / `@/components/ui/carousel/hero-background` directly
- `HeroCarousel`: full-bleed hero content (title, subtitle, prev/next arrows, `CarouselDots`) over 4 feature-chip variants — `badge` (icon + label), `stat` (big number + label), `service` (title + subtitle), `process` (step + label). Props: `slides: HeroSlide[]`, `currentSlide`, `onSlideChange`, `onPrev`, `onNext`, `isMobileSize`. All colors come from `theme.getColor(...)` — no brand props to configure.
- `HeroBackground`: crossfades between `images: ImageSourcePropType[]` on `currentSlide` change using `expo-image`'s `transition` (no manual `Animated` composition). Renders behind `HeroCarousel` as a sibling — give the shared parent `position: 'relative'` and pass `style={StyleSheet.absoluteFill}` to `HeroBackground`.
- **Must mount above `AppInitGate`** if used on a web route that needs to be crawlable/indexed via static export — see `.docs/seo-standard.md`'s AppInitGate gotcha; this component itself has no such restriction, but anything it's composed into for a public marketing page does.
- Playground: `…/playground/hero-landing-kit.tsx`

### `TestimonialsCarousel`

- Path: `@/components/ui/carousel` (barrel), or `@/components/ui/carousel/testimonials-carousel` directly
- Single-card carousel: avatar (`MyImage`, remote URL) + quote + name + company, prev/next arrows, `CarouselDots`
- Props: `testimonials: Testimonial[]`, `title?`, `isMobileSize`. Guards empty arrays and clamps the active index if the list shrinks.
- Playground: `…/playground/hero-landing-kit.tsx`

### `CarouselDots`

- Path: `@/components/ui/carousel` (barrel), or `@/components/ui/carousel/carousel-dots` directly
- Row of pressable dot indicators; each dot owns its own stable `onPress` via `useCallback` (do not inline `onPress={() => onSelect(i)}` per dot elsewhere — that's exactly what this exists to avoid)
- Props: `count`, `activeIndex`, `onSelect`, optional `style` / `dotStyle` / `activeDotStyle` to override the theme-token default look
- Used internally by `HeroCarousel` and `TestimonialsCarousel`; also usable standalone for any other carousel
- Playground: `…/playground/hero-landing-kit.tsx`

### `FloatingContact`

- Path: `@/components/ui/floating-contact`
- Stack of floating action buttons (bottom-right, `position: fixed` on web) for contact channels (call/email/chat/...). One item may set `emphasized: true` for a bigger button with a pulsing ring (native-driver `Animated`, one instance per emphasized item).
- Props: `items: FloatingContactItem[]` (`key`, `icon`, `color`, `accessibilityLabel`, `onPress`, `emphasized?`), optional `style`
- Each item carries its own `onPress` — wire real actions (`Linking.openURL('tel:...')`, `mailto:`, chat deep link) at the call site; this component has no default behavior
- Playground: `…/playground/hero-landing-kit.tsx`

## Conversational UI (chat kit)

### Pricing kit (`components/ui/pricing`)

- Path: `@/components/ui/pricing`. Everything is props-driven: the caller formats prices, numbers and dates and passes text; no plan type, API or i18n inside.
- `PricingPlanCard`: name, tagline, icon, price + period, struck price, saving chip, note, features, `ribbon`, `currentLabel`, `ctaLabel` + `onPress` (no CTA = not pressable), `featured`, `selected`. Hover (web): lift + halo; featured adds a light sweep; press shrinks; nothing under reduced motion. Featured card colours come from `palette` (`FeaturedPalette`, default navy + amber `DEFAULT_FEATURED_PALETTE`, theme-exempt on purpose: ink on the card's own gradient).
- `PlanComparisonTable`: `columns` (`highlighted` column: header in the featured colour, tinted cells, bold values) × `rows` (`values`: text, or `true` / `false` = check / dash).
- `FeatureHighlights`: 2–4 short promises (icon, title, sentence); row on desktop, stacked on mobile. Keep them true (no invented numbers).
- `UsageMeter`: label, `used`, `limit` (`null` = no bar), `valueText`, `exhaustedText`; warning colour from `warningRatio` (0.8), alert at the limit.
- `StatusSummaryCard`: `tone` (`ok` / `warning` / `alert`) tints the edge, icon disc, status pill and big figure; `children` slot (e.g. a `UsageMeter`).
- `TransferDetails`: optional numbered `steps`, QR image, detail `rows` (copy button per `copyable` row through `onCopy`), `note`. A `highlight` row (with `hint`) is the value the payer must not change (the transfer content that names the order): framed box after the other rows.
- Playground: `…/playground/pricing.tsx`

### `MyChat`

- Path: `@/components/ui/chat`
- **Core vs UI:** the logic (types, `conversationReducer`, `useConversation`, `ChatAdapter`, `createHttpChatAdapter`, `MockChatAdapter`, `generateMessageId`) lives in the package `@thinhnguyenvn/chat-core` (`packages/chat-core/`, published on npm). `src/components/ui/chat/` holds only the `MyChat*` components and re-exports the core API, so app code keeps importing from `@/components/ui/chat`. Package code must not import `@/…` (its own `tsc` and ESLint `no-restricted-imports` fail). `RenderCustomMessage` is a UI type (`ui/chat/types.ts`). In MyRN, Jest/Metro/tsc resolve the package to its source; products install the published version.
- Composition layer: `MyChat` = `MyChatList` (or `MyChatEmptyState` when there are no messages yet) + overlay `MyChatComposer`. **Do not regress the layout/keyboard/grow model** (see `openspec/specs/mychat-chat-ui/spec.md`):
  - **Axes:** `isMobile` (native **and** narrow) = composer chrome (two rows + expand). `isMobileSize` (narrow, any platform) = column width / `MAX_CHAT_WIDTH` (900). Do not use `isWeb` for both.
  - **Native keyboard:** composer `translateY` from `useReanimatedKeyboardAnimation().height`; list **must not** `translateY` (that moves FlashList’s viewport off-screen so you cannot scroll to the first message). Shrink the list on the UI thread (`marginBottom: -height`). Web: no lift. No `KeyboardAvoidingView` `behavior="padding"`. No JS `paddingTop` / `contentOffset` after the keyboard finishes. No `overflow: hidden` on the column / list wrapper that tracks the keyboard. Optional: one `scrollToEnd({ animated: false })` on `useGenericKeyboardHandler` `onEnd` if the user was already at the bottom.
  - **Wide column:** content (bubbles + composer) centered at 900; list scrollbar stays on the **window** edge. Inset items with measured column gutter — do not clip/`maxWidth` the keyboard-animated wrapper.
  - **Composer height:** native `TextInput` grows itself while `scrollEnabled` is false. Drive only a **floor** (`expandedMinHeight`, `0` = undriven) and a **ceiling** (`composerMaxHeight`). Measurements only toggle overflow (and web textarea height). Do not write animated `height` from native `contentSize`; do not remount / `isRemeasuring` to reset.
- Props: `adapter: ChatAdapter`, `onAction: (action: MessageAction) => void`, `renderCustomMessage?: (message: CustomMessage) => ReactElement | null`, `initialMessages?`, `emptyStateTitle`, `emptyStateSubtitle?`, `suggestions?: { id, label }[]` (each suggestion sends its `label` as if the user typed it), `pendingPrompt?: { id, text }` (sends `text` once per `id`), `focusComposerToken?: number` (each new value focuses the composer), `sessionStart?: ChatSessionStart | null` (contract v4: the empty chat shows the gateway's greeting and quick action cards instead of `suggestions`; a `run` card sends `quick_action`, a `prompt` card sends its label as text — get it from `adapter.startSession()` when the chat opens empty).
- **Styled cards (chat-core 0.3.0):** `result` and `confirmation` share one layout (`my-chat-result-parts.tsx`: `ResultCardHeader`, `ResultHero`, `ResultBlocks`; rows grouped by `layoutResultCard` in `result-card-layout.ts`): header with `icon` (gateway names → Ionicons in `chat-icons.ts`) + title + `subtitle`, one `hero` figure with trend/badge chips, `kpi` tiles, `section` headings, rows with `tone`/`badge`. A result card cuts plain rows at 5/10; a confirmation shows every row, keeps the changed-row dot (hero and tiles too) and draws the confirm button red (`MyButton type="tertiary"`) when `destructive`. Colours come only from `tone` — never infer green/red from a trend's direction.
- **Provider-agnostic**: `MyChat` and its `useConversation` engine know nothing about Gemini/OpenAI/MCP — only `ChatMessage` / `ConversationEvent` / `ChatAdapter`. Do not import a specific AI provider's types here.
- `ChatMessage` is a discriminated union by `kind`: `text | image | options | confirmation | form | result | custom`. Built-in kinds always render through the kit; `kind: 'custom'` is the only escape hatch for business UI (via `renderCustomMessage`), and falls back to an "unsupported message" card when the app doesn't recognize `customType` — do not try to override a built-in kind's rendering.
- Interaction lifecycle is one-way: `OptionsMessage`/`ConfirmationMessage`/`FormMessage` go from pending (buttons active) to resolved (read-only "✓ ...") and stay resolved — do not add a way to "un-resolve" one, the resolved state is meant to be permanent history.
- `MessageAction` (`navigate | external_link | custom`): `external_link` opens via `expo-web-browser` automatically. `navigate`/`custom` are always forwarded to the app's `onAction` — `MyChat` never imports `expo-router`/`@react-navigation`.
- Adapters: `MockChatAdapter` (scripted, no network — use for demos/tests) and `createHttpChatAdapter({ url, headers?, contractVersion?, getLocale?, session? })` (generic NDJSON-over-HTTP streaming; web uses `fetch` + `ReadableStream`, native uses `XMLHttpRequest` progressive-read since RN's `fetch` doesn't reliably stream response bodies on native). Both satisfy the same `ChatAdapter` interface — swapping one for the other (e.g. a real backend later) never touches `MyChat`/`useConversation`.
- Server session: `session: { appId, userId, storage }`. `storage` (`ChatSessionStorage`: async `getItem`/`setItem`/`removeItem`) is required — the package does not pick a storage; in a my-rn app wrap `@/utils/storage` (`storageGetItem`/`storageSetItem`/`storageRemoveItem`). The id is stored under `chat.session.<appId>.<userId>`.
- Contract fixtures: `packages/chat-core/contract/` (copy of the gateway's `contract/`); products keep no copy.
- Composer auto-grows via `MyChatComposerInput` (chat-kit `TextInput`, not `MyTextInput`) up to a viewport max, then scrolls internally. `isMobile`: expand/collapse (button + pull-down from input top) + send must return to the default one-line height. Not `isMobile` (web, or wide native): max column `MAX_CHAT_WIDTH` (900), attach/input/send on one row, no expand; empty placeholder is vertically centered with the action buttons. The `+` button reuses `pickImage`/`pickImageFromCamera` from `components/ui/image-picker` (native: bottom sheet Take Photo/Choose from Library; web: opens the file picker directly) — do not reimplement image picking here. Sending photos: `MyChat` calls `useConversation.sendMedia`, which uploads to the gateway and sends `send_media` when the adapter has `contractVersion: 3` + `session` (else `send_images` with local URIs). Gateway media ids on cards (`media_choice`, `confirmation.media`) render through `MyChatMediaThumbnail` (local URI first, else `adapter.mediaSource`, placeholder on 404) — reuse it, do not load `/media/:id` by hand.
- `MyChatList` is FlashList v2 with `startRenderingFromBottom` (not `inverted`, not `MyList`). Space messages with `ItemSeparatorComponent` — `gap` on `contentContainerStyle` is ignored because cells are absolutely positioned.
- `composerReplacement?: ReactNode` shows in the composer's own frame (column width, background, top corners) instead of the composer, e.g. a "you used every message this month" notice. History stays readable; the empty state drops its suggestions and quick actions; while it shows, a height change keeps the last message above it only for a reader already at the bottom. `sessionStartPending?: boolean` keeps the empty area blank until the greeting request settles.
- Playground: `…/playground/chat.tsx` — full scripted "Tạo sản phẩm" workflow (streaming → options → form → confirmation → result + actions) plus a smoke path for `external_link`/`navigate` actions.

### Shared form hooks

- `useFormWizardSteps` (`src/hooks/use-form-wizard-steps.ts`) — create/edit step index + `trigger` per step
- `useFormEntityImage` (`src/hooks/use-form-entity-image.ts`) — pick / pending / upload / cache-bust display URL
- `useOrderListExport` (`src/hooks/use-order-list-export.ts`) — filtered PDF/Excel export with cap confirm
- `useDebouncedValue` (`src/hooks/commons-hooks.ts`)
- `useClientListPaging` (`src/hooks/use-client-list-paging.ts`) — web pages / mobile load-more over an in-memory list (default page size 10)
- `useCountdown` / `formatCountdown` (`src/hooks/use-countdown.ts`) — whole seconds left until an epoch-ms target, ticking once a second (resend-code timers, holds)
- Date/id filter helpers (`src/utils/list-filter.ts`) — month ranges, toggle ids, `toApiDateTimeRange`, `singleDropdownValue`

## Write dialogs (form in a dialog)

### `ActionDialog`
`@/components/ui/action-dialog` — shell of a write dialog: title, body, inline error, cancel + submit
(locked while sending), optional secondary action (Back / Reject). Desktop: centred dialog
(`MyBottomSheet` `desktopPresentation="dialog"`); mobile: bottom sheet. Playground: `dialogs.tsx`.

### `ChoiceChips`
`@/components/ui/choice-chips` — single-choice pills (`radio` role). Use inside a dialog when the
choice is a short fixed list. A `MyDropdownInput` opened from the RN `Modal` sheet portals into that
sheet, so it is no longer hidden under the dialog.

### `InfoRow`
`@/components/ui/info-row` — one "label: value" line of a detail section (stacked on mobile); renders
nothing without a value or children.

### `ChipListInput`
`@/components/ui/chip-list-input` — multi-value text field: one input adds a chip (Enter, comma, paste
or leaving the input), tapping a chip edits it in place (empty removes it, a duplicate reverts), the
x removes it; case-insensitive de-dupe. Controlled (`values` + `onChange(values)`); optional `title`,
`hint`, `placeholder`, `error`/`errorMessage`, `itemMaxLength` (default 100), `testID`. Playground: `chips.tsx`.

Decimal strings from the BE (money, quantities) display with `formatDecimalString` and validate with
`normalizeDecimal` (`@/utils/format-decimal`) — never coerce them to `number`.

## Import cheat sheet

```ts
import MyCard from '@/components/elements/my-card'
import MyDivider from '@/components/elements/my-divider'
import MyEmptyState from '@/components/elements/my-empty-state'
import MyErrorState from '@/components/elements/my-error-state'
import MySearchInput from '@/components/elements/my-search-input'
import MySegment from '@/components/elements/my-segment'
import MySkeleton from '@/components/elements/my-skeleton'
import MyTag from '@/components/elements/my-tag'
import { MyFormCheckbox } from '@/components/form'
import { MyKeyboardAvoiding } from '@/components/ui/my-keyboard-avoiding'
import { ExpandableSearch } from '@/components/ui/expandable-search'
import { FloatingActionButton } from '@/components/ui/floating-action-button'
import { ImagePickerField, pickImage, buildImageFormData } from '@/components/ui/image-picker'
import { ChipListInput } from '@/components/ui/chip-list-input'
import { ImagePreview } from '@/components/ui/image-preview'
import { ImageSlider } from '@/components/ui/image-slider'
import { MediaListRow } from '@/components/ui/media-list-row'
import { Pagination } from '@/components/ui/pagination'
import { Stepper } from '@/components/ui/stepper'
import { WebsiteHeader } from '@/components/ui/website-header'
import { AppLocaleSwitch } from '@/i18n/app-locale-switch'
import { FormFooterBar } from '@/components/ui/form-footer-bar'
import { OrderFormLineEditor } from '@/components/ui/order-form-line'
import { TableRowMoreMenu } from '@/components/ui/table-row-more-menu'
import { NativeFullscreenModal } from '@/components/ui/native-fullscreen-modal'
import DrawerMenu from '@/components/ui/drawer-menu'
import SideBar from '@/components/ui/side-bar'
import MyTabSwitcher from '@/components/ui/my-tab-switcher'
import { MyChat, MockChatAdapter, createHttpChatAdapter, useConversation } from '@/components/ui/chat'
```

## Anti-patterns

- Blank list while loading or when empty
- Feature-local “EmptyView” / “ErrorBox” when these facades already cover the case
- New card StyleSheets for standard padded/elevated/pressable surfaces
- Importing `@expo/ui` from features (use branded facades only)
- Copying playground wrapper noise into production screens
