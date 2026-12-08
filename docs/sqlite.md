# Persistencia local con SQLite

La app usa `expo-sqlite` para guardar usuarios y tareas en el dispositivo.
Funciona en **Android, iOS, web y Expo Go**, sin backend ni configuración nativa.

## Archivos

| Archivo                          | Responsabilidad                                       |
| -------------------------------- | ----------------------------------------------------- |
| `src/db/migrations.ts`           | Esquema, versiones y datos de demostración            |
| `src/db/users.ts`                | Consultas de usuarios                                 |
| `src/db/tasks.ts`                | Consultas de tareas                                   |
| `src/db/credentials.ts`          | Verificación local de credenciales                    |
| `src/hooks/session/users/`       | Hooks de usuarios                                     |
| `src/hooks/session/tasks/`       | Hooks de tareas                                       |
| `src/hooks/guest/use-sign-in.ts` | Hook de login local                                   |
| `metro.config.js`                | Soporte de SQLite en web (wasm + `SharedArrayBuffer`) |
| `src/app/_layout.tsx`            | `SQLiteProvider` que abre la BD al iniciar            |

Las consultas SQL viven siempre en `src/db`. Los hooks que las consumen viven en
`src/hooks/<ámbito>/<dominio>`; las páginas no importan `expo-sqlite`.

## Tablas

```sql
users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)

tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)
```

## Cómo funciona

1. `SQLiteProvider` abre `app.db` y ejecuta `migrateDbIfNeeded` una sola vez.
2. Mientras carga, no renderiza los hijos.
3. Las pantallas usan hooks de la capa `hooks`:
    - `useUsers()` → `hooks/session/users/use-users.ts`.
    - `useUser(id)` → `hooks/session/users/use-user.ts`.
    - `useTasks(userId)` → `hooks/session/tasks/use-tasks.ts`.
    - `useSignIn()` → `hooks/guest/use-sign-in.ts`.
4. Las consultas SQL viven en `src/db/*.ts` y devuelven tipos de TypeScript,
   nunca filas crudas.

```tsx
import { useTasks } from '@/hooks/session/tasks/use-tasks';

const { tasks, loading, error, addTask, toggleTask, removeTask } = useTasks(userId);
```

La pantalla no importa `expo-sqlite` ni las consultas.

## Migraciones

El esquema se versiona con `PRAGMA user_version`:

- **Versión 1:** crea `users` y `tasks`.
- **Versión 2:** datos de ejemplo y eliminación de la tabla `notes` del demo
  anterior.

Para agregar una tabla:

1. Sube `DATABASE_VERSION` en `src/db/migrations.ts`.
2. Añade el bloque de la nueva versión.
3. Crea el archivo de consultas en `src/db/<dominio>.ts`.
4. Crea el hook en `src/hooks/session/<dominio>/` (o `guest`/`common` si
   corresponde).

Las migraciones se ejecutan en orden y solo una vez por dispositivo. No borres
ni reordenes las anteriores.

## Datos de demostración

El seed crea tres usuarios y tres tareas por usuario:

| Correo                  | Contraseña |
| ----------------------- | ---------- |
| `ana@istsucua.edu.ec`   | `demo123`  |
| `luis@istsucua.edu.ec`  | `demo123`  |
| `maria@istsucua.edu.ec` | `demo123`  |

Las contraseñas se guardan como SHA-256 con sal (`src/lib/crypto.ts`). Es una
demostración local: en producción se valida en un backend.

## Consultas

| Método                             | Uso                              |
| ---------------------------------- | -------------------------------- |
| `db.runAsync(sql, params)`         | `INSERT`, `UPDATE`, `DELETE`     |
| `db.getFirstAsync<T>(sql, params)` | una fila                         |
| `db.getAllAsync<T>(sql, params)`   | varias filas                     |
| `db.execAsync(sql)`                | varias sentencias sin parámetros |

**Siempre pasa los valores como parámetros** (`?` o `$nombre`). Nunca concatenes
texto del usuario en el SQL: eso es una inyección SQL.

```ts
// Bien
await db.runAsync('UPDATE tasks SET done = ? WHERE id = ?', done ? 1 : 0, id);

// Mal
await db.runAsync(`UPDATE tasks SET done = ${done ? 1 : 0} WHERE id = ${id}`);
```

## Web

SQLite en web usa WebAssembly y necesita `SharedArrayBuffer`. `metro.config.js`
agrega `wasm` a los assets y envía las cabeceras COOP/COEP en desarrollo.

Si publicas la app en un hosting estático, ese hosting debe enviar las mismas
cabeceras. En Expo Hosting se configuran desde el plugin de `expo-router` en
`app.json`.

## Cuándo pasar a una API REST

SQLite es correcto mientras los datos vivan en **un solo dispositivo**. Cambia a
una API REST propia cuando necesites:

- compartir datos entre usuarios o dispositivos;
- autenticación real;
- reglas de negocio en el servidor;
- respaldo centralizado.

La base ya trae el cliente HTTP y TanStack Query listos; revisa
[`docs/api.md`](api.md).

## Datos simples: `expo-sqlite/kv-store`

Para ajustes, preferencias o la sesión, no hace falta una tabla. `expo-sqlite`
incluye un almacén clave-valor compatible con `AsyncStorage`:

```ts
import Storage from 'expo-sqlite/kv-store';

await Storage.setItem('theme', 'dark');
const theme = await Storage.getItem('theme');
```

La sesión de la app lo usa a través de Zustand (`src/stores/session.ts`).
