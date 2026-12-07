# Persistencia local con SQLite

La app usa `expo-sqlite` para guardar datos en el dispositivo. Funciona en
**Android, iOS, web y Expo Go**, sin backend ni configuración nativa.

El ejemplo incluido es un CRUD de notas en la pestaña **Notas**.

## Archivos

| Archivo                | Responsabilidad                                       |
| ---------------------- | ----------------------------------------------------- |
| `src/db/migrations.ts` | Nombre de la BD, esquema y migraciones                |
| `src/db/notes.ts`      | Consultas tipadas del CRUD                            |
| `src/app/notes.tsx`    | Interfaz de ejemplo                                   |
| `metro.config.js`      | Soporte de SQLite en web (wasm + `SharedArrayBuffer`) |
| `src/app/_layout.tsx`  | `SQLiteProvider` que abre la BD al iniciar            |

## Cómo funciona

1. `SQLiteProvider` abre `app.db` y ejecuta `migrateDbIfNeeded` una sola vez.
2. Mientras carga, no renderiza los hijos.
3. Las pantallas usan `useSQLiteContext()` para obtener la conexión.
4. Las consultas viven en `src/db/` y devuelven tipos de TypeScript, no filas
   crudas.

```tsx
import { useSQLiteContext } from 'expo-sqlite';
import { listNotes } from '@/db/notes';

const db = useSQLiteContext();
const notes = await listNotes(db);
```

## Agregar una tabla nueva

1. Sube `DATABASE_VERSION` en `src/db/migrations.ts`.
2. Añade el bloque de la nueva versión:

```ts
if (currentVersion === 1) {
    await db.execAsync(`
        CREATE TABLE courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL
        );
    `);
    currentVersion = 2;
}

await db.execAsync(`PRAGMA user_version = ${currentVersion}`);
```

3. Crea un archivo en `src/db/` con las consultas, siguiendo `notes.ts`.

Las migraciones se ejecutan en orden y solo una vez por dispositivo. No borres
ni reordenes las anteriores: los estudiantes ya tienen datos guardados.

## Consultas

`expo-sqlite` ofrece cuatro métodos principales:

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
await db.runAsync('UPDATE notes SET title = ? WHERE id = ?', title, id);

// Mal
await db.runAsync(`UPDATE notes SET title = '${title}' WHERE id = ${id}`);
```

## Web

SQLite en web usa una versión de SQLite compilada a WebAssembly y necesita
`SharedArrayBuffer`. Por eso `metro.config.js` hace dos cosas:

1. Agrega `wasm` a las extensiones de assets.
2. Envía las cabeceras `Cross-Origin-Embedder-Policy` y
   `Cross-Origin-Opener-Policy` en el servidor de desarrollo.

Si algún día publicas la app en un hosting estático, ese hosting debe enviar las
mismas cabeceras. En Expo Hosting se configuran desde el plugin de `expo-router`
en `app.json`.

## Cuándo pasar a una API REST

SQLite es la opción correcta mientras los datos vivan en **un solo
dispositivo**. Cambia a una API REST propia cuando necesites:

- compartir datos entre usuarios o dispositivos;
- autenticación real;
- reglas de negocio en el servidor;
- respaldo centralizado.

En ese caso, la app sigue teniendo una capa de datos (`src/db/` o
`src/services/`) y solo cambia la implementación. Mantén las pantallas
separadas del acceso a datos para no reescribirlas.

## Datos simples: `expo-sqlite/kv-store`

Para ajustes, preferencias o una sesión, no hace falta una tabla. `expo-sqlite`
incluye un almacén clave-valor compatible con `AsyncStorage`:

```ts
import Storage from 'expo-sqlite/kv-store';

await Storage.setItem('theme', 'dark');
const theme = await Storage.getItem('theme');
```

Usa SQLite cuando los datos tengan estructura y consultas; usa `kv-store` cuando
solo necesites guardar un valor.
