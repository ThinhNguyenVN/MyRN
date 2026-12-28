# Platform capability specs (OpenSpec)

These folders under `openspec/specs/` are **shipped platform constraints** for this template. They are **not** a product backlog and **not** a list of features to rebuild when starting a new product.

For product work, prefer:

1. `.docs/product-kickoff.md`
2. `.docs/` conventions (`shared-ui-catalog.md`, `screen-standard.md`, `data-state-standard.md`, …)
3. Product scope files under `specs/<name>.spec.md`

Only open a capability here when you are **changing that capability** (e.g. editing bottom sheet engine, date picker, or kit APIs).

## Index

| Capability | Meaning for product AI |
|------------|------------------------|
| `expo-runtime` | App targets Expo SDK 58 — do not downgrade casually; checks required after an upgrade |
| `expo-router-navigation-imports` | Navigation import conventions for Expo Router |
| `expo-ui-system-presentation` | Hybrid UI: brand `My*` stay custom; Expo UI only behind sheet/wheel facades |
| `my-bottom-sheet-expo-ui` | Use `MyBottomSheet` facade; features must not import `@expo/ui` |
| `branded-date-picker` | Date = branded calendar (not Expo DateTimePicker) |
| `expo-ui-wheel-picker-engine` | Wheel = Expo UI on iOS behind facade; Android/web keep existing wheel |
| `layout-surface-primitives` | `MyDivider` / `MyCard` exist — see `.docs/shared-ui-catalog.md` |
| `list-async-ui-states` | `MySkeleton` / `MyEmptyState` / `MyErrorState` — see catalog + todo list |
| `my-search-input` | `MySearchInput` preset |
| `my-form-checkbox` | `MyFormCheckbox` adapter |
| `drawer-menu` | Edge drawer (`side: left\|right`) — see `.docs/shared-ui-catalog.md` + playground |
| `todo-structure-reference` | `todo` is a permanent canonical RTK Query CRUD reference; always calls `DUMMYJSON_BASE_URL`, independent of product `API_BASE_URL` |
| `mychat-conversation-engine` | In-memory `useConversation` + `ChatMessage` kinds — not a product screen |
| `mychat-chat-ui` | `MyChat` kit (FlashList from bottom, overlay composer) — see `.docs/shared-ui-catalog.md` |
| `mychat-chat-adapter` | `ChatAdapter` + mock/HTTP NDJSON streaming — not Gemini/MCP |
| `mychat-chat-core` | Core MyChat lives in published npm package `@thinhnguyenvn/chat-core`; UI re-exports it from `@/components/ui/chat` |
| `mychat-playground-workflow` | Playground `chat` scripted demo of the kit |
| `firebase-foundation` | `@/services/firebase` (native + web), on per env when `firebase/<env>/` config exists, no-op otherwise — see `.docs/firebase-standard.md` |
| `product-ui-kit-test-coverage` | Kit QA expectations (tests/smoke) — process, not a product screen |
| `picker-facade-test-coverage` | Picker helper test/smoke expectations — process, not a product screen |

Active work lives in `openspec/changes/<name>/`. Completed work is under `openspec/changes/archive/`.
