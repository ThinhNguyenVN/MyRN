# Changelog

Tracks changes to the shared kit layer (`src/components/elements`, `src/components/ui`, theme,
and kit-wide tooling) — the parts a product forked from this repo would want to pull forward.
Product-only work (`src/features/<domain>`, product branding, product API wiring) does not
belong here; see `.docs/platform-kit-sync.md`.

Add an entry under `Unreleased` in the same PR that changes shared kit code. Products pull this
repo via a manual backport, not a package/submodule, so this file is the only way a forked
product finds out what changed since it forked.

## Unreleased

### Changed: Expo SDK 58 (React Native 0.88, React 19.3)
**Products:** upgrade with `npx expo install 'expo@^58.0.0' --fix`, pull the items below, then rebuild
the native apps (`expo prebuild --clean`); this cannot ship as an OTA update.
**iOS builds need Xcode 26.4 or newer**; 26.2 fails in `expo-modules-jsi`.
- **`useUnsavedChangesGuard`:** continues a blocked navigation with `repeat()` from `usePreventRemove`
  (now imported from `expo-router`).
- **`NavigationBarHeader`, `WebsiteHeaderNav`, not-found screen:** `useCanGoBack()` instead of
  `router.canGoBack()` during render, which now throws in the static web export and can hide the Back
  button (stale value) after a deep link. **Products: replace every such call.**
- **`FormFooterBar`:** new `runWhenIdle` (`utils/run-when-idle`) replaces the removed `InteractionManager`.
- **`FormScrollProvider`:** measures fields with `view.measureLayout()` instead of `UIManager`.
- **SEO:** `expo-router/head` no longer writes into the exported HTML. Site defaults now come from
  `+html.tsx` (`getSiteHeadTags`), `JsonLd` renders in the body, and a public route needs
  `generateMetadata()` for its own static tags. See `.docs/seo-standard.md`.
- **Types:** refs use `ViewInstance` / `TextInputInstance` / `ScrollViewInstance`; style types are
  read-only, use `Mutable<ViewStyle>` (`types/styles`) for a style built step by step.
- **`@expo/ui` patch (Android sheet width):** recreated for 58.2.1. It needs `expo-ui` in
  `package.json` → `expo.autolinking.android.buildFromSource`; the prebuilt AAR ignores patches.
- **Web:** `asyncRoutes` is off, so an open tab keeps working after a deploy removes old chunks.
- **`MyWheelPicker` (iOS):** built on `@expo/ui/swift-ui` in `expo-wheel-picker-field.ios.tsx`; SDK 58
  left-aligned the wheel of `@expo/ui/community/picker`.
- **`metro.config.js`:** `inlineRequires` removed. **Products must remove it too**: with gesture-handler
  3.3.0 it crashes Android release builds on start; lint, tests and web do not show it.
- **Jest:** resolver is `react-native-reanimated/jest/resolver.js`; `@shopify/flash-list` is transformed.

### Fixed (from my-store, tablet QA)
- **`MODAL_ORIENTATIONS` (`constants/dimensions`):** every kit `Modal` now passes it as
  `supportedOrientations`. The iOS default is portrait only, so an iPad app locked to landscape
  crashed when a sheet, confirmation, drawer or image preview opened. **Products: pass it to your own
  `Modal`s too.**
- **`MyButton` `width="full"` (native):** keeps its 40/44px height in a column with a fixed height;
  it collapsed to 0 and disappeared.
- **`MyKeyboardAvoiding.ScrollView` (native):** the first field focused on a screen is scrolled above
  the keyboard; it stayed hidden until the first key press.
- **`MyIcon`:** `color` accepts every theme token (`brand/…`, `text/…`, `fill/…`, `border/…`), not
  only `icon/…`.
- **`MyTextInput` (web):** a narrow field, such as a table cell, can shrink below 100px.
- **`SideBar`:** scrolls the current item into view when the window is too short for the whole list.

### Added (from my-store, production QA)
- **`usePullRefreshing` (`hooks/use-pull-refreshing`):** true only while a refresh the user pulled for
  is running. Passing `isFetching` to a list's `refreshing` shows the spinner and its check mark over
  the first card on every background load.
- **`useServerListConfirmedAction`:** `cancelText`, for an action that is itself a cancel.
- **`MyCheckbox`:** `accessibilityLabel`, plus role and checked/disabled state.
- **i18n:** `common.searchOpen`, `searchClose`, `prevMonth`, `nextMonth`. Copy them with the kit files.

### Fixed (from my-store, production QA)
- **`MyBottomSheet`:** native: opening dismisses the keyboard (it came back over the page when the
  sheet closed), `hide()` is called once per opening (a second call rejected), and a content-sized
  iOS sheet no longer loses its title above the keyboard. Native and web: an open sheet closes when
  the route changes. Native with `visible`: a swipe, the backdrop, X or a route change now calls
  `onClose` (only `onClosed` ran, so the owner's state stayed open and the sheet could not be opened
  again). **Tests that render it must mock `usePathname` from `expo-router`.**
- **`MyTextInput` (Android, single line):** a long hint, or a dropdown value, is one ellipsized line
  instead of wrapping inside the 40px field or losing its first letters.
- **`MySurface` (Android):** no shadow on a transparent surface; it painted a grey block.
- **`MyKeyboardAvoiding`:** the toolbar's Done button is translated, and the last field and submit
  button clear the toolbar as well as the keyboard.
- **`NavigationBar`:** several right buttons no longer cover the title.
- **`MyTable` `fitWidth`:** scrolls sideways when the panel is narrower than the column floors
  instead of squeezing them. Tables without `fitWidth` are unchanged.
- **Accent text token:** `Stepper`, `MediaListRow` and `FormFooterAmountBar` color accent text with
  `brand/primary` instead of `fill/active/primary`. Same color here; a product that gives dark mode
  its own fill color for buttons keeps readable text.
- **`format-number`:** English shows K/M/B and thousand/million/billion.
- **Screen readers:** labels on the back button, sheet close button, date fields, calendar arrows,
  dropdown trigger and expandable search.

### Added (from my-store, projects expense amounts)
- **`AmountSuggestions` (`components/ui/amount-suggestions`):** word chips for a short whole
  amount (×1.000 … ×1.000.000, "4 nghìn" / "4 triệu" / up to 300 tỷ). `MyTextInput`
  `amountSuggestions` renders it. Opt-in; not on for every number field. Nothing above 300 tỷ,
  and nothing for a decimal or a value past 9 digits.

### Fixed (from my-store, cashbook chips)
- **`MyPressable`:** `maxWidth` in `style` now reaches the inner view as well, so a long label in
  a width-capped pressable (e.g. a chip in a table cell) is cut off instead of spilling into the
  next column.

### Fixed (from my-store, amount suggestion chips)
- **`AmountSuggestions` / `MyTextInput` `amountSuggestions`:** chips stay hidden until the focused
  value changes, so a prefilled amount does not open them. A field under 220px shows none; a wider
  field shows as many chips as fit on one line. Up to 9 digits still scale (`3000000` → 3 tỷ, 30 tỷ,
  300 tỷ). On web, choosing a chip applies the amount before the field blurs.

### Fixed (from my-store, sheet popovers)
- **`MyBottomSheet` (RN `Modal` branch, web and native):** the sheet wraps its content in a local
  `PortalProvider` (`shouldAddRootHost={false}` plus its own `root` `PortalHost`), so a date picker
  or dropdown opened from the sheet renders above it instead of under the `Modal`. The native OS
  sheet (`BottomSheetModal`) is unchanged.

### Fixed (mobile smoke test, from my-store PR #153)
- **`ConfirmationRoot`:** iOS shows the dialog in a `FullWindowOverlay` (a `Modal` cannot present
  over a native SwiftUI sheet, so a confirmation asked from a sheet never showed); the dialog sits in
  a `KeyboardAvoidingView` so an input dialog's buttons stay above the keyboard.
- **`MyTextInput` (Android):** single-line inputs drop the vertical padding and centre the text —
  `ReactEditText` counted them as scrollable and kept the touch, so a swipe that started on an input
  did not scroll the page. Read-only inputs with `passThroughPress` are wrapped so the press reaches
  the parent (Android ignores `pointerEvents` on an `EditText`).
- **`MyBottomSheet` (native):** scroll body pads its end by the keyboard height; on Android its
  height is capped above the keyboard so the title stays below the status bar.
- **`MyDropdownInput`:** dismisses the keyboard before opening the picker (Android re-focused the
  field after closing it); the trigger shows the start of long text on one line.
- **`MySwitch` / `Stepper` step:** `collapsable={false}` on views Reanimated or a late halo depend on
  (Android Fabric crash "child already has a parent"; square halo).
- **`MyButton`:** label `numberOfLines={1}` (Android wrapped the last word out of the button).
- **`MyErrorState`:** default retry label is translated (`common.retry`, new key) instead of `'Retry'`.
- **`NativeFullscreenModal` (Android 15 edge-to-edge):** header/footer padded by the safe-area insets.
- **`FormFieldLabel`:** long sub-titles wrap under the title; **`MySearchInput`** `autoCapitalize="none"`;
  **`MyKeyboardAvoiding`** bottom offset fits the toolbar plus the submit button.
- **Font weights:** kit styles use `FontFamily.*` instead of `fontWeight` (Android drops a custom
  family when `fontWeight` is set and falls back to the system font). MyRN has no SemiBold asset, so
  former `600` maps to `FontFamily.medium`.
- **`SiteSeo` / new `PageHead` (`components/ui/page-head`):** `expo-router/head` is rendered on web
  only (`*.web.tsx`); on iOS it threw at launch without the handoff-origin config plugin.
  `JsonLd`, `FilterPageSeo`, not-found and the SEO playground now use `PageHead`.


**Product to do:** copy the files above; replace any `import Head from 'expo-router/head'` in screens
with `PageHead`; add `common.retry` to the locale files.

### Added
- **`useKeyboardHeight`** (`hooks/use-keyboard-height`, from my-store PR #153): current
  software-keyboard height on native, `0` on web. Used by the native `MyBottomSheet`.
- **`numberFormat.allowNegative`** (`utils/format-display-number`, passed through by `MyTextInput`):
  `false` drops a typed leading `-`, for money that cannot be negative (a delivery fee, a discount).
  Default `true`, so nothing changes for existing inputs. From my-store PR #144 (Bán hàng).
  **Product to do:** copy `utils/format-display-number.ts` (+ test) and `my-text-input.tsx`.
- **`ChipListInput` (from my-store-admin PR #5):** `components/ui/chip-list-input` — multi-value text
  field (add via Enter / comma / paste / blur, tap a chip to edit in place, x removes, case-insensitive
  de-dupe). Controlled, i18n-free (copy comes from props). Pure helpers in `utils.ts` (`mergeItems`,
  `commitEdit`) with a unit test; playground `chips.tsx`; catalog section "ChipListInput".
  **Product to do:** copy the `chip-list-input` folder.
- **Write-dialog kit (from my-store-admin PR #1):** `components/ui/action-dialog` (`ActionDialog`:
  title, body, inline error, cancel + submit locked while sending, optional secondary action; dialog
  on desktop, sheet on mobile), `components/ui/choice-chips` (`ChoiceChips`, single-choice pills —
  use inside dialogs instead of `MyDropdownInput`, whose popover opens under the dialog) and
  `components/ui/info-row` (`InfoRow`). Plus `utils/format-decimal` (`formatDecimalString`,
  `normalizeDecimal`) for BE decimal strings. Playground `dialogs.tsx`; catalog section "Write dialogs".
  **Product to do:** copy the three folders and `utils/format-decimal.ts`.

### Fixed
- **`Confirmation` stacking above a bottom sheet (web):** RN-web creates a `Modal`'s portal when it
  first renders and keeps it after it closes, and `ConfirmationRoot` (mounted once at the root) and
  `MyBottomSheet` are both `Modal`s with `z-index: 9999`, so a sheet mounted later always covered a
  confirmation opened from inside it (a "Pay?" confirm behind the pay sheet). `ConfirmationRoot` now
  remounts its `Modal` for every `show` (`key` = open count), so each confirmation gets a fresh
  portal, last in the page. Unit test `confirmation-root.test.tsx`; playground Bottom Sheet demo 1
  has a button that opens a confirmation over the sheet. From my-store PR #144. Not checked on
  native (its `Modal` is the platform one). **Product to do:** copy
  `components/ui/confirmation/confirmation-root.tsx` (+ test).
- **`MyTextInput` alignment:** `textAlign` is not a `TextInput` prop here and is ignored; align the
  text (and its placeholder) with `inputStyle={{ textAlign: 'right' }}` (see the catalog).
- **`MyIcon`:** the glyph's `lineHeight` equals `size`. On web the icon font's default line height made
  the box taller than the glyph, so icons sat ~1px off-centre in circles and badges. From my-store
  PR #132. **Product to do:** copy `my-icon/my-icon.tsx`.
- **`MySegment`:** the pill split the track evenly, so options of different widths (a longer label)
  were not covered; it now slides to each option's measured position and width (equal split only
  before the first measure). Options are wrapped in a measured `slot` view.
- **`MyBottomSheet` (RN `Modal` branch, sheet and dialog):** a body taller than the panel's max height
  did not scroll and pushed the footer out; the panel's inner `Pressable` now shrinks (`panelInner`).
  From my-store PR #123.

### Added
- **Pricing kit `components/ui/pricing` (from my-store step 38/39, MY-43):** `PricingPlanCard`
  (featured gradient + hover lift/halo/sweep, saving chip, ribbon, current pill, CTA),
  `PlanComparisonTable`, `FeatureHighlights`, `UsageMeter`, `StatusSummaryCard`, `TransferDetails`
  (QR + copyable rows + steps; a `highlight` row frames the transfer content to keep, from my-store
  PR #136). Props-driven; featured colours through `palette`
  (`DEFAULT_FEATURED_PALETTE`). Playground `pricing.tsx`; catalog section "Pricing kit".
  **Product to do:** copy the folder; map your plan data to props.
- **`MySegment` option `badge`** (e.g. `-17%`) after the label, read out with it.
- **`MyChat` `composerReplacement`** (from my-store PR #133/#134): shown in the composer's frame
  instead of the composer; the empty state drops its shortcuts; `MyChatList` `pinOnComposerResize`
  keeps the last message above it for a reader at the bottom. Also `sessionStartPending` (empty area
  blank until the greeting request settles). **Product to do:** copy `my-chat.tsx`, `my-chat-list.tsx`.
- **Theme tokens `border/alert/tertiary` and `border/info/tertiary`** (`alertFaint`, `infoFaint`):
  very faint status tints for soft pills, icon discs and highlighted columns.
- **`MyBottomSheet` `desktopPresentation="dialog"` (from my-store PR #123, MY-97):** on wide screens
  (not `isMobileSize`) the panel shows in the middle of the screen (max width 560, max height as the
  sheet, all corners rounded, no drag handle or pan-to-close, footer with a top border) instead of at
  the bottom; mobile stays a sheet. Default `sheet` keeps every existing caller unchanged. Web and
  native (RN `Modal` branch) files; unused `modalOverlay`/`modalPanel` styles replaced by
  `dialogOverlay`/`dialogPanel`/`dialogFooter`. Playground demo 7; `.docs/shared-ui-catalog.md`.
  **Product to do:** copy `my-bottom-sheet` (`type.ts`, `styles.ts`, platform files).
- **`MyDropdownInput` quick-create (from my-store PR #114, MY-75):** new props `onCreateOption`
  (`(name) => Promise<DropdownOption | null>`), `fetching` and `searchedQuery`. A search text that
  matches no option shows a "Create “name”" row (after the list was searched for exactly that text,
  case-insensitive duplicate check, double-tap guarded); the created option is selected and kept for
  the trigger label. i18n `components.dropdownCreate/dropdownCreating/dropdownCreateHint`;
  playground quick-create demo; `.docs/shared-ui-catalog.md`. **Product to do:** copy
  `my-dropdown-input/{type.ts,styles.ts,my-dropdown-input.tsx}` and the three i18n keys; pass
  `fetching`/`searchedQuery` from your remote-options hook (my-store `useRemoteOptions`).
- **404 screen (from my-store, MY-47):** `src/app/+not-found.tsx` re-exports `features/not-found`
  (container + view). It must live under `src/app` so an unmatched web URL renders inside the root
  layout; expo-router's built-in fallback renders outside it and breaks hydration (React #418).
  Shows the unmatched path, "Go back" (only with history) and a primary action to
  `Routes.defaultRoute` / `Routes.login`. i18n `notFound.*`. **Product to do:** copy
  `src/app/+not-found.tsx`, `src/features/not-found/`, the `notFound` keys; add your logo to the view.
- **`FilterChoiceField` (from my-store):** `components/ui/filter-choice-field` — checkbox list for
  1–2 options, dropdown from 3 (single or multi); `onToggle(id)` must use a functional state update.
  **Product to do:** copy `src/components/ui/filter-choice-field/`.

- **Unsaved changes guard (from my-store PR #101, MY-52):** `<UnsavedChangesGuard extraDirty? />`
  (`components/form`, inside `MyForm`) and `useUnsavedChangesGuard(isDirty)` ask "Stay / Discard"
  before leaving a dirty form: stack removal (header/in-app Back, Android back, iOS swipe) via
  `usePreventRemove`; registry `unsavedChanges` (`src/hooks/unsaved-changes-registry.ts`) with
  `confirmLeave()` for lateral `router.push` and `allowLeave()` before navigating after save/delete;
  web browser back/forward + `beforeunload` (`unsaved-changes-browser.web.ts`). Header Back
  fallback (`NavigationBarHeader`, `WebsiteHeaderNav`) now asks before `router.navigate`.
  i18n `common.unsavedChanges.*`; todo form uses it; `.docs/screen-standard.md` § Unsaved changes
  guard. **Product to do:** copy `src/hooks/unsaved-changes-*.ts`, `use-unsaved-changes-guard.ts`,
  `src/components/form/unsaved-changes-guard.tsx` (+ export), the two header files, add
  `installBrowserLeaveGuard()` to `index.ts` **before** `require('expo-router/entry')` (window
  `popstate` listeners run in registration order), the i18n keys, then put the guard in every
  form and `await unsavedChanges.confirmLeave()` in your sidebar/drawer/shortcut `router.push`.
- **`OtpCodeInput` + `useCountdown` (from my-store PR #99, phone OTP login):** `components/ui/otp-code-input` —
  one hidden `TextInput` under `length` (default 6) cells, so typing, paste and SMS autofill
  (iOS/Android/web) all work; `onComplete`, `error`, `disabled`, `autoFocus`, `ref` handle
  `focus()` / `shake()` (honours reduced motion). `src/hooks/use-countdown.ts`: `useCountdown(targetAt)`
  + `formatCountdown` for resend timers. Playground `otp-code-input`. **Product to do:** copy
  `src/components/ui/otp-code-input/` and `src/hooks/use-countdown.ts`.
- **Push kit: foreground messages, opens without `data.url` (from my-store Step 15):**
  `subscribeForegroundMessages(handler)` (every push received while the app is open, e.g. a badge
  refresh), `canReceivePush` exported. Pushes without `data.url` now open on web too: the service
  worker opens `/#notification_data=<json>` and `parseLaunchData` hands the `data` to
  `subscribeNotificationOpens`. The open guard dedupes one tap by
  `notificationOpenKey(route, data, firebaseConfig.notifications.openKeyFields)` (new config,
  default `[]`). **Product to do:** copy `src/services/firebase/` (new `foreground-messages.ts`),
  `public/firebase-messaging-sw.js`, add `openKeyFields` to `firebase.config.ts` (list the `data`
  fields that identify a target).
- **`ImageThumbnailRow` (from my-store):** square thumbnail + `title` / `hint` / `note` / error
  column. **Product to do:** copy `src/components/ui/image-picker/`.
- **`useServerListConfirmedAction` `reasonInput` / `handleError`:** ask for an optional text with
  `Confirmation.prompt` (passed to `action(reason)`), or show custom error UI (return `true` to
  skip the toast). **Product to do:** copy the hook.
- **Small kit props (from my-store):** `useServerListSearchState(initialSearch)` (e.g. a keyword
  from a deep link); `MyDateRangePicker` `onConfirm` (apply on confirm instead of on every tap);
  `ProfileMenuButton` / `WebsiteHeader` `displayName` (avatar + name at the top of the menu).
- **Firebase foundation, native + web, on when config files exist (`my-rn-step-01-firebase-foundation`):** Analytics,
  Crashlytics, Remote Config and Cloud Messaging via `@react-native-firebase/*` `26.4.1` on native
  and the Firebase JS SDK (`firebase` `12.17.1`, lazy-loaded, `*.web.ts`) on web, behind
  `@/services/firebase` (no-op in Expo Go and wherever the env has no config). Web: GA4
  Analytics, Remote Config, web push (`public/firebase-messaging-sw.js`), errors as GA4
  `exception` events (no Crashlytics on web); on when `firebase/<env>/firebase-web.json` exists
  (`app.config.ts` → `extra.firebaseWeb`). Kit wiring: `firebase` task in
  `useAppInit`, `FirebaseBridge` in the root layout (auto `screen_view`, user id from auth, push
  tap → `data.url`), typed events (`AnalyticsEventMap`, extend by declaration merging), typed
  Remote Config defaults + `useRemoteConfig`, consent toggle, `requestPushPermission` /
  `setPushTokenHandler`. Native: Firebase turns on per env when `firebase/<env>/` has both
  config files (`scripts/firebase-native.js`): `app.config.ts` then adds the plugins +
  `expo-build-properties` (iOS static frameworks), and `react-native.config.js` stops excluding
  RNFirebase from autolinking — without files the app builds with no Firebase. `firebase.json`,
  `index.ts` entry (package `main`) for the background handler. Adds `expo-dev-client` and
  `expo-notifications`; native work now needs a dev client. Guide: `.docs/firebase-standard.md`.
  **Product to do:** add the 5 RNFirebase packages + `firebase@12.17.1`, `expo-dev-client`,
  `expo-notifications`, `expo-build-properties`; copy `src/services/firebase/`,
  `public/firebase-messaging-sw.js`, `src/configs/firebase.config.ts`,
  `src/configs/remote-config.defaults.ts` (replace sample keys), `firebase.json`, `index.ts`,
  `firebase/README.md`, `scripts/firebase-native.js`, `react-native.config.js` (merge if you have
  one); set `"main": "index.ts"`; merge `app.config.ts` (`resolveFirebase`, `FIREBASE_PLUGINS`,
  `readFirebaseWebConfig`, ios/android/plugins/extra fields), the `useAppInit` task and `FirebaseBridge`; add your
  `firebase/<env>/` files (web: `firebase-web.json`, then `expo start --clear`); call `requestPushPermission` + `setPushTokenHandler` where your
  product wants push. Then `npx expo prebuild --clean`.
- **MyChat empty chat and styled cards (chat-core `0.3.0`, from my-store PR #90):** `MyChat`
  takes `sessionStart` (contract v4 greeting + quick action cards; `run` cards send
  `quick_action`). Result and confirmation cards share `my-chat-result-parts.tsx`: header with
  icon/subtitle, hero figure with trend/badge chips, KPI tiles, section headings, toned rows and
  badges; confirmations show every row and a red confirm button when `destructive`. New i18n keys
  `components.chat.quick.*`. Playground chat shows a sample greeting. **Product to do:** bump
  `@thinhnguyenvn/chat-core` to `0.3.0`, copy `src/components/ui/chat/` and the
  `components.chat.quick` keys.

### Fixed
- **`TriggerModal` popover keeps the caller's theme (from my-store PR #120, MY-97):** the portal
  renders at the root host, outside the caller's providers, so on a screen forced light or dark
  (`MyThemeProvider value=…`) the dropdown options took the app theme (pale text, dark radios on a
  white panel). The portal content is now wrapped in `MyThemeProvider value={themeName}` of the
  caller. **Product to do:** copy `src/components/ui/trigger-modal/trigger-modal.tsx`.
- **`MyFormTextInput` drops the caller's `onBlur` (from my-store PR #116, step 29):** the adapter
  passed the form field's `onBlur` to `MyTextInput` after `{...rest}`, so an `onBlur` given by the
  screen was silently ignored. It now calls the field's `onBlur` (touched state) and then the
  caller's — needed e.g. to auto-save a field when it loses focus. No change for callers without
  `onBlur`. **Product to do:** copy `src/components/form/adapters/my-form-text-input.tsx`.
- **`MyTextInput` `multiline` at the one-line height (from my-store, MY-9):** text sat at the top
  of the box (web `<textarea>` does not centre like `<input>`). One-row multiline inputs now get
  8 + 24 + 8 padding/line height (`inputMultilineSingleRow`), so the text lines up with single-line
  inputs; taller multiline inputs are unchanged. **Product to do:** copy
  `src/components/elements/my-text-input/my-text-input.tsx` and `styles.ts`.
- **`MyDropdownInput` search field no longer drops characters or duplicates IME input (from my-store):** on web the picker body renders inside a `@gorhom/portal` host that receives props one commit late, so a search field controlled by the picker's state had its stale value restored between keystrokes. Fast typing lost characters ("Bosch" became "Bsh") and Vietnamese VNI/Telex composition duplicated letters ("mục" became "muuc"). The text now lives in `DropdownSearchField`, which owns its state and reports changes up; the picker clears it by remounting with a new `key`. **Product to do:** copy `src/components/elements/my-dropdown-input/dropdown-search-field.tsx` (+ test) and the matching changes in `my-dropdown-input.tsx` (`searchFieldKey` / `resetSearch`).
- **SideBar highlight stays on the current route when a press is cancelled (from my-store):** the pill no longer jumps to the pressed row before `onSelected` resolves. Return `false` to keep the current item active (for example the user stayed on a dirty form). Return a function to run after the pill starts moving, so `router.push` waits out the highlight. Playground rail uses that function. **Product to do:** copy `src/components/ui/side-bar/side-bar.tsx`, `type.ts`, and `side-bar.test.tsx`. If a sidebar asks before navigating, return `false` when the user stays and return the `router.push` from `onSelected` instead of navigating inside the handler immediately.
- **MyChat retry no longer jumps the list (chat-core `0.2.3`):** retry keeps the failed slot as a
  typing placeholder and replaces it with the new response, so the list no longer shrinks and
  jumps. **Product to do:** bump `@thinhnguyenvn/chat-core` to `0.2.3`.
- **MyChat retry no longer stacks typing indicators (chat-core `0.2.2`):** retrying a failed reply
  removes it instead of leaving an empty `pending` row behind, so N retries no longer show N rows
  of dots. **Product to do:** bump `@thinhnguyenvn/chat-core` to `0.2.2`.

### Changed
- **`ImagePickerField` `square` is a fixed square thumbnail (breaking):** `size` prop (default 120)
  instead of a full-width 200px box; `emptyHint` removed — put format/size guidance in
  `ImageThumbnailRow` `hint`. Smaller dashed border, radius `medium`.
- **`SideBar` active row:** the longest matching `href` wins, so `/settings/company` no longer lights
  up `/settings` too.
- **`FormFieldError`** grows up to 40px (two-line errors no longer clip); **`MyTag`** no longer
  shrinks in a row (`flexShrink: 0`).
- **Push open guard signature:** `createNotificationOpenGuard()` now takes `(id, key)` — build the
  key with `notificationOpenKey`.
- **MyChat E1 fixes (#62, chat-core `0.2.1`):** assistant text renders basic markdown
  (`react-native-markdown-display`); the destructive confirm button keeps the white primary text;
  result cards show at most 10 rows on wide screens and 5 on narrow ones, with an "x/y rows" line
  when cut. chat-core `0.2.1` is a contract copy only (the model's words come before the turn's
  cards). **Product to do:** bump `@thinhnguyenvn/chat-core` to `0.2.1`.
- `useAppInit`: removed the placeholder `notifications` task (a fake 500ms `setTimeout`). Native
  and protected web routes wait for `isInitialized`, so every cold start paid that 500ms for no
  work. **Product to do:** if you had added real notification setup there, keep your own task.
  Backport from my-store (cold-start fix).
- `AGENTS.md`: dropped the stale `postinstall` caveat about copying `canvaskit.wasm` (removed
  together with Skia earlier).
- **BREAKING (`MyChatComposer` used on its own):** `onSendImages` now receives
  `ChatMediaFile[]` (`{ uri, name, mimeType, file? }`) instead of `string[]` URIs.
- **MyChat core is now the package `@thinhnguyenvn/chat-core`** (`packages/chat-core/`, yarn
  workspace, `0.1.0`, published on npm by hand). Moved out of `src/components/ui/chat/`: types,
  `conversationReducer`, `useConversation`, `ChatAdapter`, `createHttpChatAdapter`,
  `MockChatAdapter`, `generateMessageId`, their tests, and the gateway `contract/` fixtures (repo
  root → `packages/chat-core/contract/`). `@/components/ui/chat` re-exports the same API (plus
  `ChatSessionStorage`), so screens keep their imports. `RenderCustomMessage` moved to the UI
  (`ui/chat/types.ts`). Behaviour and wire contract unchanged. Root `jest.config.js` `roots`,
  `tsconfig.json` `paths` and `metro.config.js` resolve the package to its source in MyRN;
  `yarn lint` also lints `packages/`; `check:commit` runs the package `typecheck`;
  `yarn create-product` removes `packages/` and pins the published version.
- **BREAKING:** `createHttpChatAdapter` `session` is now `{ appId, userId, storage }`; the app
  passes the storage for the chat session id (same key `chat.session.<app>.<user>`, so stored ids
  survive the upgrade). **Product to do:** add the dependency `@thinhnguyenvn/chat-core`, delete
  the copied core files + their tests + `contract/`, and pass `storage` wrapping
  `@/utils/storage` (`{ getItem: storageGetItem, setItem: storageSetItem, removeItem:
  storageRemoveItem }`) wherever `session` is set.

### Added
- **Tab bar center action, MyChat pending prompt / composer focus, SideBar badge:** optional
  `useTabBar({ centerAction })` + `TabBarCenterButton` (raised action, not a tab); `MyChat`
  `pendingPrompt` / `focusComposerToken` (`usePendingPrompt`); `SideBarItem` `emphasis?` /
  `badge?`. Playground: `/playground/tab-bar`, Chat toolbar + Chat rail badge. Backport from
  my-store PR #74.
- **MyChat photos over the gateway (chat-core `0.2.0`, contract v3):** `MyChat` sends picked photos
  with `useConversation.sendMedia` (upload to `POST /media`, then `send_media`) when the adapter
  declares `contractVersion: 3` and has `session`; otherwise `send_images` as before. A failed
  upload shows "couldn't upload" + Retry under the photo. New cards: `media_choice` (thumbnail
  grid with check marks, "x/max", submit within `min`..`max`, sends `select_media`) and a thumbnail
  row on `confirmation` when it has `media` (max 4, "+N"). Shared `MyChatMediaThumbnail`: local
  URI first, else `GET /media/:id` with the adapter headers (expo-image `headers`, blob URL on web),
  placeholder on 404. New i18n keys `components.chat.media*`.
  **Product to do:** bump `@thinhnguyenvn/chat-core` to `0.2.0`, set `contractVersion: 3` on
  `createHttpChatAdapter` (with `session`).
- `image-picker`: library and camera picks use `preferredAssetRepresentationMode: compatible`, so
  iOS hands back JPEG instead of HEIC (HEIC used to be skipped as unsupported).
- `createHttpChatAdapter` optional `session: { appId, userId }`: the first send uses
  `X-Chat-Session: new`, later sends reuse the id from `done.sessionId`, stored per app and user
  (localStorage on web, the kit storage helper on native). `clearSession()` calls
  `DELETE /session`; `clearAllSessions()` calls `DELETE /sessions`. A `done` line may include
  `sessionId`; handlers that only read `messageId` are unchanged. Contract copy adds
  `plain-answer-session.ndjson` (v1 and v2).
- `MyChat` (`src/components/ui/chat`): conversation kit — FlashList from the bottom, typed
  `ChatMessage` kinds (`text` / `image` / `options` / `confirmation` / `form` / `result` /
  `custom`), `useConversation` + `ChatAdapter` (`MockChatAdapter` /
  `createHttpChatAdapter` NDJSON streaming), overlay composer with auto-grow / native expand,
  web column max 900px. Playground: `playground/chat` (scripted “Tạo sản phẩm” flow). OpenSpec:
  `mychat-conversation-engine` / `mychat-chat-ui` / `mychat-chat-adapter` /
  `mychat-playground-workflow` (archived change `2026-09-18-mychat-conversation-framework`).
- `MyChat` chat contract v2 (client side of gateway M7): `createHttpChatAdapter` accepts
  `contractVersion` (sends `X-Chat-Contract`) and `getLocale` (sends `X-Locale`, read on every
  send); new `card_state` event → `ChatStreamHandlers.onCardState` → `lockState`
  (`expired | cancelled | superseded`) on `options`/`confirmation`, which removes the buttons and
  shows a label (`components.chat.cardExpired | cardSuperseded`, `cancelled`); optional
  `changedFields` highlights summary rows on a confirmation card. `contract/` is a copy of the
  gateway fixtures, parsed by `http-chat-adapter.contract.test.ts`. A product that forked earlier
  must add `onCardState` to any custom `ChatStreamHandlers` and, to opt in, pass
  `contractVersion: 2` + `getLocale`. OpenSpec change `chat-contract-v2-clients`.

### Changed
- `MyChat` user text bubble: drop the 50%/70% `minWidth` so a short message hugs its text.
  `alignSelf: 'flex-end'` keeps the bubble content-sized (including image captions); long
  text still wraps at `maxWidth`.
- `MyChat` keyboard / grow model (do not revert): list shrinks with `marginBottom` from
  keyboard-controller `height` (no list `translateY`); composer still `translateY`. Native
  input grows itself (floor + ceiling only). Column 900 uses item gutter, not overflow on
  the keyboard wrapper. Spec: `openspec/specs/mychat-chat-ui` + catalog `MyChat`.
- `MyChat` composer: Enter / Return sends; web Ctrl/Cmd/Shift+Enter keeps newline; native uses
  `submitBehavior="submit"` so Return sends without dismissing the keyboard.
- `MyChatTyping`: calm staggered opacity/scale pulse (Reanimated) for pending empty assistant
  text; mock adapter holds a short thinking delay so playground can preview it.
- `MyChat` interactive cards (`form` / `confirmation` / `options` / `result`): `minWidth`
  `70%` mobile / `50%` desktop so cards do not collapse to the `MyTextInput` 500px kit cap.
- `MyChat` user text bubble: asymmetric corner radii (smaller top-trailing) for a clearer
  “sent” affordance.
- `MySpinner`: replaced `@shopify/react-native-skia` (`Canvas`/`Path`) with `react-native-svg`
  (`Circle` + `strokeDasharray`/`strokeDashoffset`, animated via `react-native-reanimated`'s
  `useAnimatedProps`) — same technique already used in `refresh-indicator.tsx`. Removes
  `@shopify/react-native-skia` and `canvaskit-wasm` from the project entirely: no more ~8MB
  `canvaskit.wasm` shipped to `public/` on every web build, and the `postinstall` script no
  longer copies it. `MySpinner` is used inside `MyButton`/`MyButtonIcon`'s loading state, so this
  affects nearly every screen. Also removed `index.web.tsx`'s `ActivityIndicator` fallback (added
  earlier to dodge a Skia WASM load-failure crash on web) — web now renders the same branded ring
  spinner as native instead of the plain system indicator.
- `MyBottomSheet`: split into `my-bottom-sheet.native.tsx`/`my-bottom-sheet.web.tsx` (and
  `index.native.tsx`/`index.web.tsx`). The web branch never actually rendered `@expo/ui`'s
  `BottomSheetModal` (`useBottomSheet` is gated `!isWeb`), but importing anything from
  `@expo/ui/community/bottom-sheet` — including the plain `BottomSheetView`/`BottomSheetScrollView`
  re-exports used elsewhere — pulled in its `vaul` + `@radix-ui/*` web polyfill (~90KB minified)
  since Metro doesn't tree-shake per-export within a module. The web files no longer import
  `@expo/ui` at all (re-export `View`/`ScrollView`/`FlatList`/`TextInput` from `react-native`
  instead); native behavior (including the tablet/Expo-Go-wide-screen fallback to the same RN
  `Modal` implementation) is unchanged — verified via `tsc --noEmit` (clean) and a real
  `expo export -p web` before/after (bundle: 4272.9KB → 4165.5KB minified, 1112.8KB → 1086.3KB
  gzip). Full audit in `expo-ssr-gap-analysis.md` (project doc), "Phát hiện #5".
- Expo SDK 57: align to official bundled pair (`expo@~57.0.22`, `react-native-worklets@0.10.1`,
  `react-native-reanimated@4.5.1`). Drop the worklets `fun.name` patch and stop excluding
  those packages from `expo install --fix`. Expo Go must be iOS ≥ 57.0.6 / Android ≥ 57.0.3.
- `MySwitch`: `stacked` puts the label above the track (tight mobile footers).
- `FormFooterBar` / `FormFooterAmountBar`: desktop footer inner matches the form column
  (`FORM_PAGE_MAX_WIDTH` 1280). Amount bar stretches; total stays left; extra control is
  `right` (was `leading`). Primary/save actions sit on the right. Backported from `my-store`.
- `side-bar`: narrower rails — flush `280 → 240`, card `260 → 220`. Collapsed width unchanged.

### Fixed
- `apiClient` (`src/api/axios-instance.ts`): a 401 that comes back after another request's
  refresh already finished no longer starts a second refresh. If the request was sent with an
  access token the store has since replaced, it is retried once with the current token
  (`_tokenSynced`); only a 401 for the current token refreshes. A second refresh used to reuse a
  single-use refresh token and could end the session. Backport from my-store PR #75.
- `StyleSheet.absoluteFillObject` was removed from this React Native version's types (0.86 ships
  only `StyleSheet.absoluteFill`, now the same plain spreadable object shape `{ position:
  'absolute', top: 0, left: 0, right: 0, bottom: 0 }`). Four call sites still spread the old name
  (`my-bottom-sheet`'s `backdropHit`, `hero-background`'s
  `heroBackgroundBaseImage`/`heroBackgroundOverlay`, `floating-contact`'s `pulseRing`) — since
  spreading `undefined` is a silent no-op in JS, this wasn't a type-only issue: those four styles
  were actually missing their absolute-fill positioning at runtime the whole time (no `tsc` gate
  in CI to catch it — see the platform review note on adding one). Renamed all four to
  `StyleSheet.absoluteFill`. Also `my-segment`'s active option label referenced
  `FontFamily.semibold`, which was never a real key (`FontFamily` only has
  `thin`/`regular`/`medium`/`bold`, matching the four bundled Roboto weights — no semibold font
  asset exists) — changed to `FontFamily.medium`, matching the weight `tabbar` already uses for
  its own active label.
- `FormFooterAmountBar`: long totals shrink/ellipsis instead of shoving `right` off the bar.
  Backported from `my-store`.
- `MyBottomSheet`: on web always use RN `Modal` instead of BottomSheetModal/vaul. Nested
  pickers inside another RN Modal (e.g. a fullscreen filter) were portaled behind it and
  never appeared. Backported from `my-store`.
- `MyDropdownInput` / `MyTextInput`: clear (X) lives in the field `endIcon` and stops
  the parent open-press; the trigger hit box matches `MAX_INPUT_WIDTH`. Backported from
  `my-store`.
- `MyTextInput` `numberFormat`: focus selects the whole value so the next keystroke
  replaces it. Backported from `my-store`.
- `side-bar`: collapse/expand remasured rows at `y = 0` on web, so the active pill jumped to
  the first item. Highlight Y is now computed from row/section heights (sections use a fixed
  expanded height of 40). Backported from `my-store`.
- `side-bar`: the active-item highlight (and row color/opacity) stuttered on web when the
  destination screen did a heavy synchronous re-render. Reanimated `withTiming` interpolates on
  the JS main thread there, so it contended with that work; native is unaffected because it
  already animates on the UI thread. Web now drives those properties with a compositor CSS
  `transition` instead, and still `cancelAnimation`s before writing a new native `withTiming` so
  overlapping updates cannot race.
- `src/theme/colors.ts`: `icon.active.tertiary` was hardcoded to `white`, breaking the otherwise
  monotonic `active` ladder (`900 → 700 → white → 300`) and making the icon disappear if that
  token was ever used on a light surface. Now `gray500`, matching `text.active.tertiary`. The 13
  call sites that relied on the old `white` value (playground buttons, `side-bar`, `image-preview`,
  `table-row-more-menu`, `floating-contact`, `my-checkbox`, `my-dropdown-input`) now use the new
  `icon/contrast/dark` token instead (see Added below) — same rendered color, correct token.
- `swipeable-item`: the card shadow/border went through three rounds of fixes. It started
  clipped by the row's own `overflow: hidden` reveal-strip container (moved outside `clip` via a
  new `elevation`/`cardStyle` shell); the shell then rendered static (not sliding with the
  content) and behind a revealed strip's opaque background (now animates with the same
  `translateX` and paints after `clip`); and even once correctly positioned, it rendered
  soft/blurry on iOS. Root cause of the blur: iOS needs an explicit `backgroundColor` to compute
  a crisp, radius-aware shadow, but the shell had to stay transparent so it wouldn't paint over
  `children` — two conflicting requirements on one layer. Split into two: an opaque shadow layer
  hidden under `clip`, and a transparent border layer painted after it. Verified pixel-identical
  to `MySurface`'s own shadow via direct pixel sampling on a real iOS Simulator (a screenshot-only
  "looks fixed" claim was wrong the first time — don't trust rendering fixes on iOS without
  sampling actual pixels on device/simulator).
- `swipeable-item`: Android's elevation approximation used a divisor of 2 instead of
  `MySurface`'s own 4, making the fallback ~2x more pronounced than intended.
- `side-bar`: the active-item highlight pill could land on the wrong row after navigating (only
  surfaced once the item list became scrollable — see Changed below). Root cause was `withSpring`
  not reliably converging on react-native-web (it could get stuck mid-flight at an arbitrary
  value) and its completion callback never firing there, which let a "still animating" guard get
  stuck and permanently block future highlight updates. Every write path now unconditionally
  re-asserts the current target instead of trusting that guard, and uses `withTiming` instead of
  `withSpring`, which converges reliably on web.
- `side-bar`: the collapse/expand toggle button snapped to its new position instead of sliding
  with the rail — it computed `left` from a plain boolean instead of the shared `collapseProgress`
  value the rail itself animates on. Now driven by the same value via `useAnimatedStyle`.
- `image-picker`: clicking the picker on web could get stuck showing only a loading spinner, with
  the native file dialog never opening. `expo-image-picker`'s web shim opens the dialog by
  dispatching a click on a hidden `<input type="file">`, which only works when it runs
  synchronously within the click's own call stack. Web's permission check is an unconditional
  granted no-op, but `await`-ing it before launching still cost a microtask hop — enough to drop
  the click's user-activation in some cases. Skipped on web so the launch call is reached
  synchronously, in the same task as the click.
- `expandable-search`: expanded width had no upper bound — on a wide desktop window it stretched
  the field far past any reasonable search-bar width, pushing the trailing close button off the
  screen entirely. Capped at `EXPANDABLE_SEARCH_MAX_WIDTH` (480px).
- `my-button`, `carousel-dots`: style arrays/objects passed to memoized children were rebuilt on
  every render, defeating their `memo` — now memoized so only the parts that actually changed
  re-render.
- `my-tab-switcher`, `drawer-menu`, `profile-menu-button`, `collapsible`, `my-form-field`: inline
  arrow handlers in JSX (banned by `coding-conventions.md` §5) replaced with named
  `useCallback` handlers — `my-form-field`'s was a ref callback, which fired on every re-render
  rather than only on mount/unmount.
- `my-button`, `floating-contact`, `table-row-more-menu`, hero/testimonials carousel, `my-switch`,
  image-preview/image-slider chrome: hardcoded hex colors and shadow colors replaced with theme
  tokens (`getColor(...)`), matching the kit's own "no hardcoded colors" standard. Colors that
  are genuinely theme-independent (photo-overlay chrome, modal backdrop scrims) are now marked
  with a `theme-exempt` comment instead of silently drifting.

### Added
- Product SEO building blocks for e-commerce products built on this template:
  `buildProductJsonLd`/`buildBreadcrumbJsonLd` (`src/utils/product-json-ld.ts`, pure schema.org
  JSON-LD builders), `<JsonLd>` render component, `useCanonicalUrl`/`<FilterPageSeo>` (canonical
  + noindex for filterable list pages), and `getOptimizedImageUrl`/`IMAGE_CDN_PROVIDER`
  (`src/configs/image-cdn.config.ts`, single override point like `brand.config.ts`, pass-through
  no-op by default). `scripts/generate-seo-files.js` now also accepts an optional product-root
  `seo.sitemap.source.js` exporting `getSitemapEntries()` to build the sitemap from a real
  catalog instead of the static `seo.config.json.sitemapRoutes` list — falls back to the static
  list when that file doesn't exist. These are platform-agnostic building blocks only; no product
  data or catalog logic lives in MyRN itself. Full usage checklist in `.docs/seo-standard.md` §
  "Applying SEO to a real e-commerce product".
- `i18n`: persist/hydrate app locale (`app.locale` in storage), default from the device,
  `AppLocaleSwitch` on `MySegment`. Backported from `my-store`. `useAppInit` runs
  `hydrateAppLocale`; `WebsiteHeader` shows a compact switcher. `FALLBACK_LOCALE` stays
  `en` in this template (products override, e.g. my-store uses `vi`).
- `my-segment`: sliding labeled pill for 2+ equal-width values (`options`, `value`,
  `onChange`, `size?: 'compact' | 'default'`). Backported from `my-store` so products stop
  inventing a local `*-switcher` for locale / period / billing. Playground:
  `…/playground/segment.tsx`.
- `menu-list-card`: optional `trailing` on a row (replaces the chevron); `onPress` is
  optional so a row can host a control without being a button.
- `text/contrast/{light,dark}` and `icon/contrast/{light,dark}` theme tokens
  (`src/theme/colors.ts`): pick a text/icon color that reads well **on top of one specific
  fill/badge/button**, independent of the app's light/dark theme — a screen in one theme can have
  both a dark-fill button and a light-fill badge at once, so this couldn't be solved by the
  existing `active`/`inactive` ladder or by switching theme. Replaces the previous workarounds
  (`brand/white`, hardcoded `'#ffffff'`) for that need; see `.docs/ui-theme-standard.md` §
  "`active`/`inactive` vs `contrast`" for when to use which, including the `warning`-solid gotcha
  (a bright brand color can still need dark text).
- `src/types/icon.ts`: shared Ionicons name type, deduping the same
  `ComponentProps<typeof Ionicons>['name']` pattern independently redeclared in `side-bar` and
  `drawer-menu` (the same pattern still exists in ~9 other files — `menu-list-card`,
  `media-list-row`, `table-row-more-menu`, `tabbar`, `floating-action-button`,
  `profile-menu-button`, `my-button`, `my-icon`, `my-alert` — not yet swept).
- `scripts/check-hardcoded-colors.js` (`yarn lint:tokens`, wired into `check:commit`): guards
  `src/components/{elements,ui}` against hardcoded color literals re-appearing.
- `src/configs/brand.config.ts`: the brand palette (`primary`/`secondary`/`tertiary`/
  `quaternary`/`accent`) is now a single override point — rebranding a new product no longer
  requires editing `src/theme/colors.ts` internals.
- `scripts/create-product-from-kit.js` (`yarn create-product`): prompts for app identity and
  rewrites `template.config.json`. Replaces `reset-project` (the `create-expo-app` template
  script, which wiped the repo back to blank — the wrong move for a repo meant to be forked with
  its structure intact).
- `src/components/ui/my-table`: shared web-table shell (`MySurface` panel + horizontal scroll +
  `Pagination` footer) backported from `my-store`. A product declares `columns:
  MyTableColumn[]` — width/align/gap/`hideWhen` are computed once and applied identically to the
  header and every row cell via `React.cloneElement`, so a product can no longer let a header's
  style and a row's style hand-drift apart (the recurring bug class this replaces). Cell content
  stays fully product-owned via `renderHeader`/`renderCell`. See `shared-ui-catalog.md` § `MyTable`.
- `src/hooks/use-measured-table-columns.ts` + `src/utils/responsive-visibility.ts`
  (`resolveHysteresisVisible`): the width-measurement + hysteresis-based show/hide primitives
  `MyTable`'s responsive column-hiding is built on — Schmitt-trigger-style (hide/show thresholds
  a margin apart) so a table's own width oscillating a few px near a breakpoint (e.g. the
  browser scrollbar appearing/disappearing as a column hides) can't flicker a column open/closed
  forever.
- `jest.config.js`: added a `resolver` for `react-native-worklets` (reanimated 4's native
  runtime resolves to its non-`.native.ts` build under Jest) plus `moduleNameMapper` stubs for
  `@expo/vector-icons` and `expo-haptics` — both pull in `expo-modules-core` native code at
  import time that Jest/jsdom has no bridge for. Without these, no component that renders
  `MyIcon` or `MyPressable` (i.e. almost everything) can be full-rendered in a test; `MyTable`'s
  own test suite is the first component test in this repo that actually exercises this path.

### Changed
- `my-tab-switcher`: add `fillParent` (default `true`, reports-style full-height pane). Nested
  inside a page `ScrollView`, `flex: 1` on both the switcher and its pane lets iOS trap pans in
  the inner scroll. Pass `fillParent={false}` so the switcher hugs content. Playground demo
  (already inside a scroll) now uses hug mode.
- `swipeable-item`: card shadow/border layer logic extracted into `use-card-shell.ts` (the main
  file had grown to 471 lines picking up loose ends across the shadow-fix commits above); the
  swipe-to-delete commit-threshold formula, previously repeated identically 4x across
  `settle()`/`onUpdate()` for the left/right strips, deduped into one `commitThreshold()` worklet
  helper; the card corner radius, previously `Radius.large` hardcoded in two places plus
  `getRadius('large')` in `styles.ts`, centralized into one `CARD_SHELL_RADIUS` export; the
  `SwipeableActionButtons` export (zero consumers anywhere in the codebase) removed.
- `side-bar`: item list is now scrollable (`ScrollView`) instead of a plain `View` that silently
  clipped once a product's menu grew past the rail's height. Row-position measurement switched
  from a cross-container `measureLayout()` call to reading each row's own `onLayout` event
  (relative to its direct parent), which is simpler and immune to the container now sitting
  inside a `ScrollView`'s scrolling wrapper.
- `side-bar`: real collapsed/expanded rail state is now wired up end-to-end — `collapsed`/
  `collapseProgress` existed on the component already but nothing drove them. Only `variant="flush"`
  gets the animated rail-width shrink; `variant="card"` still only fades labels. A
  `SidebarCollapseToggle` button and default-expanded behavior are demonstrated in the playground.
- Playground: merged the "Expandable Search" demo into "Search Input" (`search-input.tsx`) — both
  showcase search-input variants and didn't need separate sidebar entries.
- `my-text`, `my-icon`, `my-surface`: normalized to the standard shared-kit folder layout
  (`foo.tsx` + `type.ts` + `index.tsx` re-export only) — these three predated the convention.
- Home screen (`src/app/(public)/(tabs)/index.tsx`) split into
  `src/features/home/screens/{home-screen.container,home-screen.view,use-home-screen}` per
  `screen-standard.md`; the unreachable second `src/app/(public)/home.tsx` (dead, non-functional
  buttons) was removed.
- Retired some Expo-template scaffolding: `external-link.tsx` deleted (dead code);
  `icon-symbol.tsx`/`.ios.tsx` deleted; `collapsible` rebuilt on `MyIcon`/`MyPressable`.
  `parallax-scroll-view.tsx` was deleted in the same pass and home/playground headers were moved
  to a plain `ScrollView`, but that dropped a `padding: 16` the component supplied around its own
  content with nothing replacing it, leaving those two screens edge-to-edge with no inset — it
  was restored and both screens use it again.

### Added
- `MyChat` composer: multi-image attachments — pick up to 5 photos at once (`pickImages` in
  `components/ui/image-picker`: native `selectionLimit`, web multi-select `<input>`), staged in a
  preview strip (remove / add more before sending). Each photo shows immediately at its original
  resolution while resize (900px longest edge, preserves aspect ratio, `expo-image-manipulator`)
  runs in the background and swaps in in place; Send is disabled until every staged photo has
  resized. Re-picking an already-staged photo is silently deduped (`PickedImage.sourceId`:
  library `assetId`, or `file.name:size:lastModified` on web — a re-picked file's `uri` is never
  stable) and picking past the 5-image cap is trimmed, both with a toast instead of failing
  outright. `pickImages()` also skips individual unsupported/oversized files instead of failing
  the whole batch (`PickImagesResult { images, skippedCount }`) — previously one bad file dropped
  everything picked alongside it. New deps: `expo-image-manipulator`, `expo-file-system` (the
  latter only to delete resized temp files that end up unused, e.g. removed from the preview
  before sending). OpenSpec: archived change `2026-09-20-mychat-multi-image-attachments`.

### Changed
- `MyChat` `ImageMessage`: `imageUri: string` → `imageUris: string[]` (1-5 images per message);
  `useConversation().sendImage(uri, caption?)` → `sendImages(uris, caption?)`; `ConversationEvent`
  case `send_image` → `send_images`. No production consumer besides the playground demo, updated
  in the same change.
- `MyChatImageMessage`: photos render on a neutral card (own background + soft shadow via
  `MySurface`, matching `interactiveCard`/`unknownCard`) instead of the brand-tinted "sent"
  bubble — a solid brand-color fill behind a photo (especially a light/white one) read as dated,
  not as a "sent" indicator like it does for plain text. The sent/received signal (brand fill +
  asymmetric corner) now lives in a separate caption pill below the photo(s) when the message has
  one. Multi-photo layout: fixed-width row, up to 3 photos per row and sized down to fit fewer,
  independent of the chat column's width (a `maxWidth`/shrink-wrap-based grid left a stretched
  card with empty trailing space, worst on narrow/mobile columns).
