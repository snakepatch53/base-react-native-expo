---
name: sqlite-migration
description: Add or change SQLite tables, columns, indexes, migrations or demo seed in this Expo base without breaking existing installs. Use when editing the schema, queries, or seed data.
---

# Cambios de esquema en SQLite

Lee `docs/sqlite.md` antes de tocar la base. Rutas desde la raíz del repo.

## Reglas

1. **Nunca edites una migración ya publicada.** Agrega una versión nueva.
2. Sube `DATABASE_VERSION` en `src/db/migrations.ts`.
3. Las migraciones corren **una vez por dispositivo**; los alumnos ya tienen
   datos.
4. Usa `CREATE TABLE IF NOT EXISTS` y `PRAGMA foreign_keys = ON`.
5. El seed debe ser **idempotente**: comprueba si ya hay datos antes de
   insertar.
6. Parámetros `?`/`$nombre` siempre. Nunca concatenes SQL del usuario.

## Esquema actual

```
users (id, name, email UNIQUE, password_hash, salt, created_at)
tasks (id, user_id FK, title, done, created_at)
```

`DATABASE_VERSION = 2`:

- v1: crea `users` y `tasks`.
- v2: seed de demo y `DROP TABLE notes` del demo anterior.

## Agregar una tabla

En `src/db/migrations.ts`:

```ts
const DATABASE_VERSION = 3;

// dentro de migrateDbIfNeeded, después de v2:
if (currentVersion < 3) {
    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
    `);
    currentVersion = 3;
}
```

Luego:

1. Crea `src/db/<dominio>.ts` con las consultas tipadas.
2. Crea el hook en `src/hooks/<ámbito>/<dominio>/` (`session`, `guest` o
   `common`).
3. Consume el hook desde la pantalla.
4. Actualiza `docs/sqlite.md`.

## Agregar una columna

SQLite no permite `ADD COLUMN NOT NULL` sin valor por defecto. Usa:

```ts
if (currentVersion < 3) {
    await db.execAsync(`
        ALTER TABLE tasks ADD COLUMN due_date TEXT;
    `);
    currentVersion = 3;
}
```

- Si la columna es obligatoria, añádela con `DEFAULT` o en dos pasos.
- Los datos existentes reciben `NULL`; la UI y los tipos deben tolerarlo.

## Seed

Solo dentro de la versión que corresponda y con una comprobación:

```ts
const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM courses');
if ((row?.count ?? 0) === 0) {
    await db.runAsync('INSERT INTO courses (name) VALUES (?)', 'Demo');
}
```

- Los usuarios usan `hashPassword()` de `src/lib/crypto.ts`; nunca guardes
  contraseñas en texto plano.
- Guarda el `lastInsertRowId` si necesitas relacionar filas.
- Usa `withTransactionAsync` si insertas varias filas dependientes.

## Verificar

1. **Base limpia:** borra los datos del sitio en web (OPFS/IndexedDB) o
   desinstala la app en nativo; abre la app y revisa que el seed exista.
2. **Base existente:** prueba con una base de la versión anterior; no debe
   perder datos ni fallar.
3. Flujo de la app: listar, crear, editar, eliminar.
4. `pnpm check`.
5. `expo export --platform web`.

## Errores comunes

- `no such table`: la migración no se ejecutó o la versión no subió.
- `FOREIGN KEY constraint failed`: falta `PRAGMA foreign_keys = ON` o el padre
  no existe.
- Datos duplicados en el seed: falta la comprobación de vacío.
- `setState` dentro del efecto: usa estado derivado por id (ver
  `use-tasks.ts`).
- Cambiar el nombre de una tabla existente: crea la nueva, copia, elimina la
  vieja en la misma migración.

## Referencias

- `docs/sqlite.md`
- `docs/arquitectura.md`
- `src/db/migrations.ts`
- `src/db/users.ts`
- `src/db/tasks.ts`
- `src/db/credentials.ts`
- `src/hooks/session/users/`
- `src/hooks/session/tasks/`
- `src/hooks/guest/use-sign-in.ts`
