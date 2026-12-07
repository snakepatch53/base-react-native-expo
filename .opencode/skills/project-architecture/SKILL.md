---
name: project-architecture
description: Cómo está organizada esta base Expo/React Native (rutas guest/auth, features, UI compartida, SQLite, Zustand y Uniwind). Úsala al agregar pantallas, features, tablas, hooks de datos, autenticación o al modificar la arquitectura.
---

# Arquitectura de la base

App Expo + React Native para el IST Sucúa. Maneja login local, usuarios y
tareas. Antes de crear archivos, respeta estas reglas.

## Stack

- Expo SDK 58, React Native 0.88, React 19, TypeScript estricto.
- Expo Router con `Stack.Protected` y JavaScript Tabs.
- Uniwind + Tailwind CSS 4 (`className`, sin `StyleSheet`).
- SQLite con `expo-sqlite`; estado global con Zustand + `kv-store`.
- Iconos Ionicons vía `@/components/common/icon`.

## Reglas de oro

1. **Rutas solo en `src/app`.** Todo `.tsx` ahí es una ruta. No pongas
   componentes, hooks ni lógica en `app`.
2. **`(guest)` es público, `(auth)` requiere sesión.** Se protege con
   `Stack.Protected`; no con condicionales dentro de las pantallas.
3. **Código de dominio en `src/features/<dominio>`** con `components/`, `db/` y
   `hooks/`. Dominios actuales: `auth`, `users`, `tasks`.
4. **Compartido en `src/components`**: `ui/` (Button, TextField, Card, Avatar,
   EmptyState), `layout/` (Screen, ScreenHeader, tema de tabs), `common/` (Icon,
   ThemeToggle). Utilidades en `src/lib`.
5. **No dupliques carpetas `common`/`guest`/`auth` en cada capa.** Guest vs auth
   es un asunto de rutas, no de estructura de carpetas.
6. **Estilos con `className`.** Tokens en `src/global.css` (`@theme`). No uses
   `StyleSheet.create` ni hexadecimales fuera de `global.css`.
7. **La pantalla no toca SQLite.** Usa los hooks de la feature.
8. **Estado:** local → `useState`; compartido de UI/sesión → Zustand; datos
   persistentes → SQLite.
9. **Un solo sistema de tabs** (React Navigation de Expo Router) en
   `src/app/(auth)/_layout.tsx`. No agregues `NativeTabs` ni `expo-router/ui`.
10. **No uses `@expo/vector-icons`** (deprecado); usa el wrapper `Icon`.

## Mapa

```
src/app/
  _layout.tsx           providers, sesión, Stack.Protected, marco móvil web
  index.tsx             redirige a /users o /login
  (guest)/login.tsx
  (auth)/
    _layout.tsx         Tabs: Users, My tasks, Profile
    users/              _layout (Stack), index, [id]
    my-tasks.tsx
    profile.tsx
src/features/
  auth/                 db/auth.ts, hooks/use-sign-in.ts, components/login-form
  users/                db/users.ts, hooks/use-users|use-user, components/user-card
  tasks/                db/tasks.ts, hooks/use-tasks, components/task-item|task-form
src/components/
  common/               icon.tsx, theme-toggle.tsx
  layout/               screen.tsx, use-tab-theme.ts
  ui/                   button, text-field, card, avatar, empty-state
src/db/migrations.ts    esquema, versiones y seed
src/stores/session.ts   Zustand + kv-store
src/hooks/              use-session-hydrated.ts
src/lib/crypto.ts       hash SHA-256 con sal
```

## Datos y sesión

- Tablas: `users` (id, name, email, password_hash, salt) y `tasks` (id, user_id,
  title, done).
- Seed: 3 usuarios, contraseña `demo123`:
  `ana@istsucua.edu.ec`, `luis@istsucua.edu.ec`, `maria@istsucua.edu.ec`.
- `useSession` guarda `{ id, name, email }` y se persiste con
  `expo-sqlite/kv-store`. Espera `useSessionHydrated()` antes de decidir rutas.
- Verificación de credenciales en `features/auth/db/auth.ts`; es una **demo
  local**, no un patrón de producción.

## Recetas

### Agregar una pantalla protegida

1. Crea `src/app/(auth)/mi-pantalla.tsx`.
2. Usa `Screen` y `ScreenHeader` de `@/components/layout/screen`.
3. Si debe ser una tab, agrega `Tabs.Screen` en `src/app/(auth)/_layout.tsx`.
4. No necesitas otro guard: `(auth)` ya está protegido.

### Agregar una feature

```
src/features/<dominio>/
  components/<algo>.tsx
  db/<dominio>.ts
  hooks/use-<dominio>.ts
```

- `db` recibe `SQLiteDatabase` como parámetro y devuelve tipos.
- `hooks` usan `useSQLiteContext`, manejan `loading/saving/error` y exponen
  acciones que devuelven `boolean`.
- La pantalla solo consume el hook.

### Agregar una tabla

1. Sube `DATABASE_VERSION` en `src/db/migrations.ts`.
2. Añade el bloque de la nueva versión con `CREATE TABLE`.
3. Crea el archivo `db` y el hook en la feature.
4. Actualiza `docs/sqlite.md`.

### Agregar estado global de UI

- Crea `src/stores/<nombre>.ts` con `create` de Zustand.
- Suscríbete con selectores: `useStore((s) => s.campo)`.
- No dupliques filas de SQLite en el store.

### Agregar un componente compartido

- `components/ui` si es un primitivo reutilizable.
- `features/<dominio>/components` si solo sirve a ese dominio.
- Usa `className` y los tokens (`brand-green`, `brand-navy`, `surface`, `card`,
  `ink`, etc.).

## Comandos

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm doctor
pnpm web
pnpm start
```

Solo pnpm. `npm install`/`yarn` están bloqueados. Antes de terminar una tarea,
ejecuta typecheck, lint y format.

## Referencias

- `docs/arquitectura.md`
- `docs/sqlite.md`
- `docs/estado.md`
- `docs/estilos.md`
- `docs/versions.md`
- `docs/guia-estudiantes.md`
