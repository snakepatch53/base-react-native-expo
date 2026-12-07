This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

This repository uses **pnpm** (enforced by `preinstall`). Use the scripts in
`package.json` instead of `npx`:

```bash
pnpm expo install <package>  # resolves SDK-compatible versions
pnpm start                    # dev server
pnpm lint                     # ESLint
pnpm typecheck                # tsc --noEmit
pnpm doctor                   # expo-doctor
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Styling

- All styling uses **Tailwind CSS 4 via Uniwind** with the `className` prop. Do
  not add `StyleSheet.create`, themed wrapper components, or hardcoded brand hex
  values in components.
- Brand tokens live in `src/global.css` (`@theme`): `brand-green`,
  `brand-navy`, `surface`, `card`, `ink`, etc.
- Use `dark:` variants for dark mode; do not branch on color scheme for styles.
- Wrap third-party components with `withUniwind` when they need `className`.
- Icons use `@/components/common/icon` (`Icon`), backed by
  `@react-native-vector-icons/ionicons` (typed Ionicons names). Do not add
  `@expo/vector-icons`; it is deprecated.
- Prettier handles imports (`prettier-plugin-organize-imports`, removes unused
  imports) and Tailwind class order (`prettier-plugin-tailwindcss`, must be
  last in the plugin list). Do not enable VS Code's Organize Imports.
- Web renders inside a 430×844 phone frame on desktop (full width on phones),
  with bottom tabs. Design mobile-first; use `web:` for browser-only
  adjustments. Browser scrollbars are hidden in `src/global.css`.
- Docs: `docs/estilos.md` and https://docs.uniwind.dev/llms.txt

## Architecture

- Routes live only in `src/app`. `(guest)` is public, `(auth)` requires a
  session; access is enforced with `Stack.Protected`.
- Domain code lives in `src/features/<domain>` (`components`, `hooks`, `db`).
- Shared UI lives in `src/components/{ui,common,layout}`; utilities in
  `src/lib`.
- Do not duplicate `common`/`guest`/`auth` folders in every layer. Guest vs
  auth is expressed by route groups.
- Skills for agents: `project-architecture`, `add-feature`,
  `sqlite-migration`, `auth-session` (`.opencode/skills`).
- Docs: `docs/arquitectura.md`

## State

- Local screen state: `useState`.
- Shared UI state: Zustand stores in `src/stores` (session). Always subscribe
  with selectors (`useStore((state) => state.x)`).
- Persisted domain data: SQLite via the feature layer
  (`src/features/*/db` + `src/features/*/hooks`).
- Data access lives in feature hooks (`useUsers`, `useUser`, `useTasks`).
  Screens should not import `expo-sqlite` or query the DB directly.
- Docs: `docs/estado.md`

## Testing

- Tests use **jest-expo**, **Jest 30** and **@testing-library/react-native 14**.
- Colocate them in `__tests__/*-test.ts` or `__tests__/*-test.tsx`.
- Cover pure logic and component behavior. `jest-expo` mocks native modules;
  mock `expo-sqlite` for data hooks.
- Run `pnpm test` (or `pnpm check` for everything) before finishing.
- Docs: `docs/testing.md`

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
