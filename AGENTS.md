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
pnpm test                     # Jest + Testing Library
pnpm check                    # typecheck + lint + format + tests
pnpm doctor                   # expo-doctor
pnpm eas:login                # EAS login (one time)
pnpm eas:init                 # link project to Expo (one time per repository)
pnpm build:apk                # APK in the EAS cloud
```

Run `pnpm check` before declaring any task done. Android APKs are built in the
EAS cloud; do not require students to install Android Studio.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. EAS CLI is **not** a project dependency: run it through `pnpm dlx eas-cli@28.2.0` or the scripts in `package.json` (`pnpm eas:...`, `pnpm build:apk`). Do not add `eas-cli` to dependencies; `expo-doctor` flags that.
Docs: https://docs.expo.dev/eas/index.md

## Styling

- All styling uses **Tailwind CSS 4 via Uniwind** with the `className` prop. Do
  not add `StyleSheet.create`, themed wrapper components, or hardcoded brand hex
  values in components.
- Brand tokens live in `src/global.css` (`@theme`): `brand-green`,
  `brand-navy`, `surface`, `card`, `ink`, etc.
- Typography is **Inter**, loaded with `expo-font`/`@expo-google-fonts/inter`.
  Import `Text` from `@/ui/common/text` (it applies `font-sans`); do not import
  `Text` from `react-native`. Use `font-medium`, `font-semibold` and `font-bold`
  for weights.
- Use `cn` from `@/lib/utils` for conditional classes or when a component
  receives a `className`. It combines `clsx` + `tailwind-merge`, so the last
  conflicting class wins. Do not concatenate class strings with template
  literals.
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

- Routes live only in `src/app`. `(guest)` is public, `(session)` requires a
  session; access is enforced with `Stack.Protected`.
- The first split is the **access level**: `session` (authenticated), `guest`
  (public) and `common` (shared). This applies to `hooks`, `ui`, `layout`,
  `components` and `features`.
- Domain/data layers stay global: `src/api` (HTTP), `src/db` (SQLite),
  `src/stores` (Zustand) and `src/lib` (pure utilities).
- Reusable presentation lives in `src/ui/<level>`, `src/layout/<level>` or
  `src/components/<level>/<domain>`.
- `src/features/<level>/<route>` is **page-local code only**: pieces used by one
  page that are not reused. It mirrors the `app` route tree; `index` and `[id]`
  folders match the route. It has no `common` level.
- Promotion rule: when a second page needs a feature-local piece, move it to
  `components`, `ui`, `layout` or `hooks`. Do not duplicate.
- `session` is the authenticated access level; the local credential query lives
  in `src/db/credentials.ts` (not `db/session.ts`) and the login hook in
  `src/hooks/guest/use-sign-in.ts`.
- Skills for agents: `project-architecture`, `add-feature`,
  `sqlite-migration`, `auth-session` (`.opencode/skills`).
- Docs: `docs/arquitectura.md`

## State

- Local page state: `useState`; if a page needs a local hook, put it in
  `src/features/<level>/<route>/`.
- Shared UI state: Zustand stores in `src/stores` (session). Always subscribe
  with selectors (`useStore((state) => state.x)`).
- Persisted domain data: SQLite in `src/db/<domain>.ts`, consumed through
  `src/hooks/<level>/<domain>/`.
- Data access lives in hooks (`useUsers`, `useUser`, `useTasks`). Screens should
  not import `expo-sqlite` or query the DB directly.
- Remote data uses **TanStack Query** (`useQuery`/`useMutation`) via
  `src/api/<domain>.ts` + `src/hooks/<level>/<domain>/`. The
  `QueryClientProvider` is in the root layout; `src/api/client.ts` wraps `fetch`
  with `ApiError`, timeout and optional Bearer token.
- The remote API login (`stores/api-session.ts`) is a demo separate from the
  local SQLite session; do not merge them.
- Docs: `docs/estado.md` and `docs/api.md`

## Testing

- Tests use **jest-expo**, **Jest 30** and **@testing-library/react-native 14**.
- Colocate each test next to the file it covers, using `.test.ts` or
  `.test.tsx` (`button.tsx` → `button.test.tsx`). Do not create `__tests__`
  folders or a parallel `tests/` tree.
- Do not put tests in `src/app`: every `.tsx` there is a route. Test the
  page-local pieces in `features`, or the hooks/components they use.
- Cover pure logic and component behavior. `jest-expo` mocks native modules;
  mock `expo-sqlite` for data hooks.
- If two or more tests need the same helper, put it in `src/test-utils/`.
- Run `pnpm test` (or `pnpm check` for everything) before finishing.
- Docs: `docs/testing.md`

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build (install `expo-dev-client` and add a development profile) or `pnpm build:apk` for a preview APK.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
