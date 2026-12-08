---
name: project-architecture
description: Cómo está organizada esta base Expo/React Native (ámbitos session/guest/common, capas globales, features locales, SQLite, TanStack Query, Zustand y Uniwind). Úsala al agregar páginas, componentes, hooks, tablas, APIs o al modificar la arquitectura.
---

# Arquitectura de la base

App Expo + React Native para el IST Sucúa. Maneja login local, usuarios,
tareas y demos de API. Antes de crear archivos, respeta estas reglas.

## Stack

- Expo SDK 58, React Native 0.88, React 19, TypeScript estricto.
- Expo Router con `Stack.Protected` y JavaScript Tabs.
- Uniwind + Tailwind CSS 4 (`className`, sin `StyleSheet`).
- `clsx` + `tailwind-merge` en `src/lib/utils.ts` (`cn`) para clases
  condicionales y conflictos.
- SQLite con `expo-sqlite`; estado global con Zustand + `kv-store`.
- APIs remotas con TanStack Query y un cliente `fetch` propio.
- Tipografía Inter cargada con `expo-font`; usa `Text` de `@/ui/common/text`.
- Iconos Ionicons vía `@/components/common/icon`.

## Regla principal

**Primero el ámbito de acceso, después el dominio.**

| Ámbito    | Significado                            |
| --------- | -------------------------------------- |
| `session` | Solo se usa con sesión iniciada.       |
| `guest`   | Solo se usa sin sesión.                |
| `common`  | Se comparte entre `session` y `guest`. |

Se aplica a `hooks`, `ui`, `layout`, `components` y `features`.
`features` solo tiene `session` y `guest`: una página no puede ser de ambos.

## Reglas de oro

1. **Rutas solo en `src/app`.** Todo `.tsx` ahí es una ruta. No pongas
   componentes, hooks ni lógica en `app`.
2. **`(guest)` es público; `(session)` requiere sesión.** Se protege con
   `Stack.Protected`, no con condicionales en las pantallas.
3. **Capas globales de datos:** `src/api` (HTTP), `src/db` (SQLite),
   `src/stores` (Zustand) y `src/lib` (utilidades puras).
4. **Capas de presentación y hooks por ámbito:** `src/hooks/<ámbito>`,
   `src/ui/<ámbito>`, `src/layout/<ámbito>`, `src/components/<ámbito>`.
5. **`src/features/<ámbito>/<ruta>` es código local de una página.** No es una
   capa de dominio. Solo se crea cuando una página necesita desagregarse.
6. **Promoción:** si una pieza de `features` se usa en otra página, se mueve a
   `components`, `ui`, `layout` o `hooks`. No se duplica.
7. **Estilos con `className`.** Tokens en `src/global.css` (`@theme`). No uses
   `StyleSheet.create` ni hexadecimales fuera de `global.css`. Para clases
   condicionales o `className` externo usa `cn` de `@/lib/utils`; no concatenes
   strings.
8. **Tipografía:** usa `Text` de `@/ui/common/text`, que aplica `font-sans`
   (Inter). No importes `Text` desde `react-native`.
9. **La pantalla no toca datos directamente.** Usa hooks: SQLite con
   `hooks/<ámbito>`, APIs con `useQuery`/`useMutation`.
10. **`session` es el ámbito autenticado.** La verificación local está en
    `src/db/credentials.ts`; el login en `src/hooks/guest/use-sign-in.ts`.
11. **La sesión remota es una demo separada** (`stores/api-session.ts`); no se
    mezcla con `useSession`.
12. **Un solo sistema de tabs** (React Navigation de Expo Router) en
    `src/app/(session)/_layout.tsx`. No agregues `NativeTabs` ni `expo-router/ui`.
13. **No uses `@expo/vector-icons`** (deprecado); usa el wrapper `Icon`.

## Mapa

```
src/app/
  _layout.tsx           providers, Stack.Protected, marco móvil web
  index.tsx             redirige a /users o /login
  (guest)/login.tsx
  (session)/
    _layout.tsx         Tabs: Usuarios, Mis tareas, API, Perfil
    users/              _layout (Stack), index, [id]
    my-tasks.tsx
    api/                _layout (Stack), index, posts/, auth
    profile.tsx

src/api/
  client.ts             fetch + ApiError + timeout
  query-client.ts       TanStack Query
  auth.ts               API remota de autenticación
  posts.ts              endpoints y tipos de posts

src/db/
  migrations.ts         esquema, versiones y seed
  credentials.ts        verificación local de credenciales
  users.ts              consultas de usuarios
  tasks.ts              consultas de tareas

src/hooks/
  session/              users, tasks, posts, api-session, use-tab-theme
  guest/use-sign-in.ts
  common/use-session-hydrated.ts

src/ui/
  session/ guest/       reservados
  common/               Button, TextField, Card, Avatar, EmptyState

src/layout/
  session/ guest/       reservados
  common/screen.tsx     Screen y ScreenHeader

src/components/
  session/tasks/        task-item.tsx
  guest/                reservado
  common/               icon.tsx, theme-toggle.tsx

src/features/
  session/
    users/index/        user-card.tsx
    my-tasks/           task-form.tsx
    api/posts/index/    post-card.tsx
  guest/
    login/              login-form.tsx

src/stores/
  session.ts            Zustand + kv-store
  api-session.ts        demo remota

src/lib/
  crypto.ts             hash SHA-256 con sal
  format.ts             helpers
```

## `features`: código local de una página

`features` replica el árbol de `app`, cambiando `(session)`/`(guest)` por
`session`/`guest`:

| Ruta                                | Feature                             |
| ----------------------------------- | ----------------------------------- |
| `app/(session)/users/index.tsx`     | `features/session/users/index/`     |
| `app/(session)/users/[id].tsx`      | `features/session/users/[id]/`      |
| `app/(session)/my-tasks.tsx`        | `features/session/my-tasks/`        |
| `app/(session)/api/posts/index.tsx` | `features/session/api/posts/index/` |
| `app/(guest)/login.tsx`             | `features/guest/login/`             |

Dentro de una feature los archivos van planos. Solo se crean subcarpetas si la
página tiene muchas partes. No se repiten `components/`, `hooks/` ni `db/`.

Ejemplo:

- `TaskForm` solo lo usa `my-tasks` → `features/session/my-tasks/task-form.tsx`.
- `TaskItem` lo usan `my-tasks` y `users/[id]` →
  `components/session/tasks/task-item.tsx`.

## Recetas

### Agregar una página

1. Crea la ruta en `src/app/(guest)/` o `src/app/(session)/`.
2. Usa `Screen` y `ScreenHeader` de `@/layout/common/screen`.
3. Si debe ser una tab, agrega `Tabs.Screen` en
   `src/app/(session)/_layout.tsx`.
4. No necesitas otro guard: `(session)` ya está protegido.
5. Si la página crece, crea `src/features/<ámbito>/<ruta>/` y mueve ahí lo que
   solo usa esa página.

### Agregar un componente reutilizable

- Primitivo visual → `src/ui/<ámbito>`.
- Estructura de pantalla → `src/layout/<ámbito>`.
- Composición reutilizable en 2+ páginas → `src/components/<ámbito>/<dominio>`.
- Si solo lo usa una página → `src/features/<ámbito>/<ruta>`.
- Para texto usa `Text` de `@/ui/common/text`, no el de `react-native`.
- Usa `cn` de `@/lib/utils` para condicionales u overrides de clases.
- Usa `className` y los tokens (`brand-green`, `brand-navy`, `surface`, `card`,
  `ink`, etc.).

### Agregar un hook

- Hook de dominio/datos → `src/hooks/<ámbito>/<dominio>/use-<algo>.ts`.
- Hook compartido → `src/hooks/common/`.
- Hook local de una página → `src/features/<ámbito>/<ruta>/use-<algo>.ts`.
- Si el hook local se reutiliza, muévelo a `hooks/<ámbito>/<dominio>`.

### Agregar una tabla

1. Sube `DATABASE_VERSION` en `src/db/migrations.ts`.
2. Añade el bloque de la nueva versión con `CREATE TABLE`.
3. Crea las consultas en `src/db/<dominio>.ts`.
4. Crea el hook en `src/hooks/<ámbito>/<dominio>/`.
5. Actualiza `docs/sqlite.md`.

### Agregar una pantalla con datos remotos

```
src/api/<dominio>.ts                            tipos, endpoints y query keys
src/hooks/<ámbito>/<dominio>/use-<dominio>.ts   useQuery / useMutation
src/features/<ámbito>/<ruta>/                   UI local de la página
```

- Crea el cliente con `createApiClient` de `@/api/client`.
- Usa `useQuery` para lectura y `useMutation` + `invalidateQueries` para
  escritura.
- Cubre loading, error con reintento y vacío en la pantalla.
- Detalles en `docs/api.md`.

### Agregar estado global de UI

- Crea `src/stores/<nombre>.ts` con `create` de Zustand.
- Suscríbete con selectores: `useStore((s) => s.campo)`.
- No dupliques filas de SQLite ni datos remotos en el store.

## Tests

- El test vive al lado del archivo: `button.tsx` → `button.test.tsx`,
  `use-posts.ts` → `use-posts.test.tsx`.
- No uses carpetas `__tests__` ni un árbol `tests/` paralelo.
- No pongas tests en `src/app`: todo `.tsx` ahí es una ruta. Testea las piezas
  de `features` o los hooks/componentes que usa.
- Si dos o más tests comparten helpers, créalos en `src/test-utils/`.
- Documentación: `docs/testing.md`.

## Comandos

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm doctor
pnpm web
pnpm start
```

Solo pnpm. `npm install`/`yarn` están bloqueados. Antes de terminar una tarea,
ejecuta `pnpm check`.

## Referencias

- `docs/arquitectura.md`
- `docs/api.md`
- `docs/sqlite.md`
- `docs/estado.md`
- `docs/estilos.md`
- `docs/testing.md`
- `docs/versions.md`
- `docs/guia-estudiantes.md`
