# Arquitectura del proyecto

La app se organiza en tres capas: **rutas**, **features** y **base compartida**.

## Estructura

```
src/
├── app/                    # SOLO rutas de Expo Router
│   ├── _layout.tsx         # providers + Stack.Protected
│   ├── index.tsx           # redirección según la sesión
│   ├── (guest)/            # sin sesión
│   │   └── login.tsx
│   └── (auth)/             # con sesión
│       ├── _layout.tsx     # tabs
│       ├── users/          # lista y detalle
│       ├── my-tasks.tsx
│       └── profile.tsx
│
├── features/               # lógica y UI de cada dominio
│   ├── auth/
│   ├── users/
│   └── tasks/
│
├── components/
│   ├── ui/                 # Button, TextField, Card, Avatar…
│   ├── layout/             # Screen, ScreenHeader, tema de tabs
│   └── common/             # Icon, ThemeToggle
│
├── db/                     # SQLiteProvider, migraciones y seed
├── stores/                 # estado global (sesión)
├── hooks/                  # hooks compartidos
└── lib/                    # utilidades (hash de contraseña)
```

Cada feature contiene lo suyo:

```
features/users/
├── components/user-card.tsx
├── db/users.ts
└── hooks/use-users.ts
```

## Reglas de ubicación

1. **Ruta** → `src/app`. Todo archivo `.tsx` dentro de `app` es una ruta; no
   pongas componentes ahí.
2. **Lógica o UI de un dominio** → `src/features/<dominio>`.
3. **Se usa en 2+ features** → `src/components/ui`, `src/lib` o `src/hooks`.
4. **Específico de una sola pantalla** → `features/<dominio>/components`.
5. **guest vs auth** se expresa con los route groups `(guest)` y `(auth)` y con
   `Stack.Protected`. No se replican carpetas `guest`/`auth` en cada capa.

## Flujo de sesión

1. `login.tsx` llama `useSignIn()`.
2. `authenticate()` busca el usuario en SQLite y compara el hash.
3. `useSession` guarda `{ id, name, email }` en Zustand, persistido con
   `expo-sqlite/kv-store`.
4. `Stack.Protected` muestra `(guest)` o `(auth)` según haya sesión.
5. Al cerrar sesión se limpia el store y el router vuelve a `/login`.

```
login → authenticate (SQLite) → useSession (Zustand) → Stack.Protected
```

## Usuarios de demostración

| Correo                  | Contraseña |
| ----------------------- | ---------- |
| `ana@istsucua.edu.ec`   | `demo123`  |
| `luis@istsucua.edu.ec`  | `demo123`  |
| `maria@istsucua.edu.ec` | `demo123`  |

Se crean en el seed de `src/db/migrations.ts`.

## Autenticación: alcance de la demo

Esta autenticación es **local y didáctica**:

- La contraseña se guarda como SHA-256 con sal (`src/lib/crypto.ts`).
- La sesión se guarda en el dispositivo (`kv-store`), no hay tokens ni backend.
- Las rutas protegidas son del lado del cliente: no reemplazan la seguridad de
  un servidor.

En una app real, el login se valida en un backend con bcrypt/Argon2, tokens
seguros y control de acceso del servidor. Está documentado así para que los
alumnos no lo usen como patrón de producción.

## Dónde mirar

- [`docs/estado.md`](estado.md): cuándo usar `useState`, Zustand o SQLite.
- [`docs/sqlite.md`](sqlite.md): tablas, migraciones y hooks de datos.
- [`docs/estilos.md`](estilos.md): Tailwind/Uniwind e iconos.

## Skills para agentes

La arquitectura está resumida para asistentes de código en `.opencode/skills`:

| Skill                  | Para qué                                            |
| ---------------------- | --------------------------------------------------- |
| `project-architecture` | estructura general y reglas                         |
| `add-feature`          | crear una feature, pantalla o CRUD de punta a punta |
| `sqlite-migration`     | cambiar tablas, migraciones o seed                  |
| `auth-session`         | login, sesión y rutas protegidas                    |

OpenCode las muestra automáticamente cuando la tarea coincide con su
descripción.
