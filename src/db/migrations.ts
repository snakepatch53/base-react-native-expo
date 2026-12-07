import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Nombre del archivo de base de datos. En iOS/Android vive dentro del
 * almacenamiento privado de la app; en web, en el navegador.
 */
export const DATABASE_NAME = 'app.db';

/**
 * Versión actual del esquema. Súbela cada vez que agregues una migración.
 */
const DATABASE_VERSION = 1;

/**
 * Crea o actualiza el esquema usando `PRAGMA user_version`.
 *
 * Para agregar una migración:
 * 1. Sube `DATABASE_VERSION`.
 * 2. Añade un bloque `if (currentVersion === N) { ... }`.
 */
export async function migrateDbIfNeeded(db: SQLiteDatabase) {
    const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    let currentVersion = result?.user_version ?? 0;

    if (currentVersion >= DATABASE_VERSION) {
        return;
    }

    if (currentVersion === 0) {
        await db.execAsync(`
            PRAGMA journal_mode = 'wal';

            CREATE TABLE notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                body TEXT NOT NULL DEFAULT '',
                done INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);
        currentVersion = 1;
    }

    await db.execAsync(`PRAGMA user_version = ${currentVersion}`);
}
