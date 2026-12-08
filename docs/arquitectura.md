# Arquitectura del proyecto

La app se organiza con dos ejes:

1. **Capa técnica:** `api`, `db`, `hooks`, `ui`, `layout`, `components`, `stores` y `lib`.
2. **Ámbito de acceso:** `session` (autenticado), `guest` (público) y `common` (se usa en ambos).

La regla es: **primero el ámbito de acceso, después el dominio**. En `hooks`, `ui`, `layout`, `components` y `features`, el primer nivel siempre es el ámbito. `features` solo tiene `session` y `guest`, porque una página no puede pertenecer a ambos.

`features` no es una capa de dominio. Es el **código local de una página**: piezas que separamos para que la ruta no sea gigante, pero que sabemos que no se reutilizan en otra pantalla.

## Estructura

```
src/
├── app/                         # SOLO rutas de Expo Router
│   ├── _layout.tsx              # providers, Stack.Protected, marco web
│   ├── index.tsx                # redirección según la sesión
│   ├── (guest)/                 # sin sesión
│   │   └── login.tsx
│   └── (session)/               # con sesión
│       ├── _layout.tsx          # tabs
│       ├── users/               # lista y detalle
│       ├── my-tasks.tsx
│       ├── api/                 # demos de consumo de APIs
│       └── profile.tsx
│
├── api/                         # acceso remoto
│   ├── client.ts                # fetch + ApiError + timeout
│   ├── client.test.ts
│   ├── query-client.ts          # TanStack Query
│   ├── auth.ts                  # API remota de autenticación
│   └── posts.ts                 # endpoints y tipos de posts
│
├── db/                          # acceso local (SQLite)
│   ├── migrations.ts            # esquema, versiones y seed
│   ├── credentials.ts           # verificación local de credenciales
│   ├── users.ts                 # consultas de usuarios
│   └── tasks.ts                 # consultas de tareas
│
├── hooks/
│   ├── session/                 # hooks del área autenticada
│   │   ├── users/
│   │   │   ├── use-users.ts
│   │   │   └── use-user.ts
│   │   ├── tasks/
│   │   │   └── use-tasks.ts
│   │   ├── posts/
│   │   │   ├── use-posts.ts
│   │   │   └── use-posts.test.tsx
│   │   ├── api-session/
│   │   │   └── use-api-auth.ts
│   │   └── use-tab-theme.ts
│   ├── guest/                   # hooks del área pública
│   │   └── use-sign-in.ts
│   └── common/                  # hooks compartidos
│       └── use-session-hydrated.ts
│
├── ui/
│   ├── session/                 # reservado: primitivos exclusivos de session
│   ├── guest/                   # reservado: primitivos exclusivos de guest
│   └── common/                  # primitivos compartidos
│       ├── avatar.tsx
│       ├── avatar.test.tsx
│       ├── button.tsx
│       ├── button.test.tsx
│       ├── card.tsx
│       ├── copy-button.tsx
│       ├── copy-button.test.tsx
│       ├── empty-state.tsx
│       ├── text-field.tsx
│       ├── text-field.test.tsx
│       ├── text.tsx
│       └── text.test.tsx
│
├── layout/
│   ├── session/                 # reservado
│   ├── guest/                   # reservado
│   └── common/
│       └── screen.tsx           # Screen y ScreenHeader
│
├── components/
│   ├── session/                 # componentes reutilizables de session
│   │   └── tasks/
│   │       └── task-item.tsx
│   ├── guest/                   # reservado
│   └── common/                  # compartidos por guest y session
│       ├── icon.tsx
│       └── theme-toggle.tsx
│
├── features/                    # código local de una página
│   ├── session/
│   │   ├── users/
│   │   │   └── index/
│   │   │       └── user-card.tsx
│   │   ├── my-tasks/
│   │   │   └── task-form.tsx
│   │   └── api/
│   │       └── posts/
│   │           └── index/
│   │               └── post-card.tsx
│   └── guest/
│       └── login/
│           └── login-form.tsx
│
├── stores/                      # estado global
│   ├── session.ts               # sesión local (Zustand + kv-store)
│   └── api-session.ts           # sesión de la API de demostración
│
├── lib/                         # utilidades puras
│   ├── crypto.ts                # hash SHA-256 con sal
│   ├── format.ts                # helpers de formato
│   └── utils.ts                 # cn (clsx + tailwind-merge)
└── global.css                   # Tailwind + Uniwind + tokens
```

Los directorios marcados como **reservado** no se crean hasta que exista una pieza exclusiva de ese ámbito. Hoy todo lo de `ui` y `layout` es `common`.

Los tests viven **al lado del archivo** con `.test.ts` o `.test.tsx`, sin
carpetas `__tests__`. En `app` no se ponen tests porque todo `.tsx` ahí es una
ruta; se prueban las piezas de `features` y los hooks/componentes.

## Ámbitos de acceso

| Ámbito    | Significado                            | Rutas            |
| --------- | -------------------------------------- | ---------------- |
| `session` | Solo se usa con sesión iniciada.       | `app/(session)/` |
| `guest`   | Solo se usa sin sesión.                | `app/(guest)/`   |
| `common`  | Se comparte entre `session` y `guest`. | —                |

- En `ui`, `layout` y `components` un primitivo compartido va a `common/`.
- En `hooks` un hook compartido va a `common/`.
- En `features` no existe `common/`: cada página es de `session` o de `guest`.

## Cómo decidir dónde va un archivo

1. **¿Es una ruta?** → `src/app`. Todo `.tsx` ahí es una pantalla.
2. **¿Es una consulta SQL?** → `src/db`.
3. **¿Es una petición HTTP?** → `src/api`.
4. **¿Es un hook?** → `src/hooks/<ámbito>/<dominio>`.
5. **¿Es un primitivo visual?** → `src/ui/<ámbito>`.
6. **¿Es estructura de pantalla?** → `src/layout/<ámbito>`.
7. **¿Es un componente reutilizable en 2+ páginas?** → `src/components/<ámbito>/<dominio>`.
8. **¿Solo lo usa una página?** → `src/features/<ámbito>/<ruta>`.

La regla de promoción:

```
empieza local en features/<ámbito>/<ruta>
        ↓
otra página lo necesita
        ↓
se mueve a components / ui / layout / hooks
```

No se duplica. Se mueve y se actualizan los imports.

## `features`: código local de una página

`features` replica el árbol de `app`, cambiando `(session)` y `(guest)` por `session` y `guest`. La regla es mecánica: **misma ruta, sin extensión**.

| Ruta                                | Feature                             |
| ----------------------------------- | ----------------------------------- |
| `app/(session)/users/index.tsx`     | `features/session/users/index/`     |
| `app/(session)/users/[id].tsx`      | `features/session/users/[id]/`      |
| `app/(session)/my-tasks.tsx`        | `features/session/my-tasks/`        |
| `app/(session)/api/posts/index.tsx` | `features/session/api/posts/index/` |
| `app/(guest)/login.tsx`             | `features/guest/login/`             |

Dentro de una feature los archivos van planos. Solo se crean subcarpetas si la página tiene muchas partes. No se repiten `components/`, `hooks/` ni `db/` por cada página.

### Ejemplo: `TaskItem` vs `TaskForm`

- `TaskForm` solo lo usa `my-tasks` → `features/session/my-tasks/task-form.tsx`.
- `TaskItem` lo usan `my-tasks` y `users/[id]` → `components/session/tasks/task-item.tsx`.

Si mañana el detalle de usuario también permite crear tareas, `TaskForm` se promueve a `components/session/tasks/`.

### Ejemplo: `LoginForm`

`LoginForm` solo lo usa la página de login, así que vive en `features/guest/login/login-form.tsx`. Si otra pantalla pública lo reutiliza, se mueve a `components/guest/`.

## Capas de datos

Estas capas no se dividen por acceso porque son infraestructura compartida:

| Carpeta  | Responsabilidad                                  |
| -------- | ------------------------------------------------ |
| `api`    | Cliente HTTP, TanStack Query y endpoints remotos |
| `db`     | Esquema, migraciones, consultas SQLite y seed    |
| `stores` | Estado global de UI y sesión                     |
| `lib`    | Utilidades puras sin React                       |

La pantalla no importa `expo-sqlite` ni llama `fetch` directamente. Usa un hook.

## Sesión y autenticación

```
login (guest)
  → useSignIn (hooks/guest/use-sign-in.ts)
  → authenticate (db/credentials.ts)
  → useSession (stores/session.ts)
  → Stack.Protected muestra (session)
```

- `useSession` guarda `{ id, name, email }` y se persiste con `expo-sqlite/kv-store`.
- `useSessionHydrated` vive en `hooks/common/` porque espera la rehidratación antes de decidir rutas.
- `Stack.Protected` muestra `(guest)` o `(session)` según haya sesión.

### `session` no es `auth`

- `session` es el **ámbito autenticado** y también el estado de la sesión.
- `db/credentials.ts` verifica las credenciales locales. No se llama `db/session.ts` para evitar confundirlo con el store.
- `api/auth.ts` es el dominio remoto de autenticación (`/auth/login`, `/auth/me`), no un ámbito de acceso.
- La demo remota vive en `hooks/session/api-session/use-api-auth.ts` y `stores/api-session.ts`.

La autenticación local es **didáctica**:

- La contraseña se guarda como SHA-256 con sal (`src/lib/crypto.ts`).
- La sesión se guarda en el dispositivo; no hay tokens ni backend.
- Las rutas protegidas son del lado del cliente.

En una app real el login se valida en un backend con bcrypt/Argon2, tokens seguros y control de acceso del servidor.

## Usuarios de demostración

| Correo                  | Contraseña |
| ----------------------- | ---------- |
| `ana@istsucua.edu.ec`   | `demo123`  |
| `luis@istsucua.edu.ec`  | `demo123`  |
| `maria@istsucua.edu.ec` | `demo123`  |

Se crean en el seed de `src/db/migrations.ts`.

## Consumo de APIs

La app incluye **TanStack Query** y un cliente `fetch` en `src/api`:

- `api/client.ts`: `apiFetch`, `ApiError`, timeout y token opcional.
- `api/query-client.ts`: defaults de caché y reintentos.
- `api/posts.ts` y `api/auth.ts`: endpoints y tipos.
- `hooks/session/posts/use-posts.ts`: `useQuery` de posts.
- `hooks/session/api-session/use-api-auth.ts`: login remoto de demostración.
- `features/session/api/posts/index/post-card.tsx`: UI local de la lista.

La demo remota es independiente del login local. Está explicada en
[`docs/api.md`](api.md).

## Dónde mirar

- [`docs/api.md`](api.md): cliente HTTP, TanStack Query, tokens y errores.
- [`docs/estado.md`](estado.md): `useState`, Zustand, SQLite y estado local de página.
- [`docs/sqlite.md`](sqlite.md): tablas, migraciones y hooks de datos.
- [`docs/estilos.md`](estilos.md): Tailwind/Uniwind, iconos y ubicación de componentes.
- [`docs/testing.md`](testing.md): Jest, RNTL y mocking.
- [`docs/apk.md`](apk.md): guía simple para generar un APK con EAS Build.
- [`docs/apk-avanzado.md`](apk-avanzado.md): perfiles, AAB, keystore y build local.

## Skills para agentes

La arquitectura está resumida para asistentes de código en `.opencode/skills`:

| Skill                  | Para qué                                                |
| ---------------------- | ------------------------------------------------------- |
| `project-architecture` | estructura general, ámbitos y reglas                    |
| `add-feature`          | crear una página y decidir qué va global y qué va local |
| `sqlite-migration`     | cambiar tablas, migraciones o seed                      |
| `auth-session`         | login local, sesión y rutas protegidas                  |

OpenCode las muestra automáticamente cuando la tarea coincide con su
descripción.
