import type { SQLiteDatabase } from 'expo-sqlite';

import { createSalt, hashPassword } from '@/lib/crypto';

export const DATABASE_NAME = 'app.db';

const DATABASE_VERSION = 2;

const usersSchema = `
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        done INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
`;

const demoUsers = [
    {
        name: 'Ana Torres',
        email: 'ana@istsucua.edu.ec',
        password: 'demo123',
        tasks: [
            { title: 'Revisar el sílabo de la unidad', done: true },
            { title: 'Preparar la práctica de SQLite', done: false },
            { title: 'Actualizar el repositorio del curso', done: false },
        ],
    },
    {
        name: 'Luis Cumbanama',
        email: 'luis@istsucua.edu.ec',
        password: 'demo123',
        tasks: [
            { title: 'Diseñar la pantalla de login', done: true },
            { title: 'Documentar la API del proyecto', done: false },
            { title: 'Revisar accesibilidad de la app', done: false },
        ],
    },
    {
        name: 'María Santi',
        email: 'maria@istsucua.edu.ec',
        password: 'demo123',
        tasks: [
            { title: 'Crear tareas de ejemplo', done: false },
            { title: 'Probar la app en Expo Go', done: true },
            { title: 'Preparar la exposición final', done: false },
        ],
    },
];

async function seedIfEmpty(db: SQLiteDatabase) {
    const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM users');
    if ((row?.count ?? 0) > 0) {
        return;
    }

    for (const demo of demoUsers) {
        const salt = createSalt();
        const passwordHash = await hashPassword(demo.password, salt);

        const result = await db.runAsync(
            'INSERT INTO users (name, email, password_hash, salt) VALUES (?, ?, ?, ?)',
            demo.name,
            demo.email,
            passwordHash,
            salt,
        );

        for (const task of demo.tasks) {
            await db.runAsync(
                'INSERT INTO tasks (user_id, title, done) VALUES (?, ?, ?)',
                result.lastInsertRowId,
                task.title,
                task.done ? 1 : 0,
            );
        }
    }
}

/**
 * Crea el esquema y los datos de demostración.
 *
 * Versión 1: usuarios y tareas.
 * Versión 2: datos de ejemplo y eliminación de la tabla `notes` del demo
 * anterior.
 */
export async function migrateDbIfNeeded(db: SQLiteDatabase) {
    await db.execAsync('PRAGMA foreign_keys = ON');

    const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    let currentVersion = result?.user_version ?? 0;

    if (currentVersion >= DATABASE_VERSION) {
        return;
    }

    if (currentVersion < 1) {
        await db.execAsync(`
            PRAGMA journal_mode = 'wal';
            ${usersSchema}
        `);
        currentVersion = 1;
    }

    if (currentVersion < 2) {
        await db.execAsync(`
            ${usersSchema}
            DROP TABLE IF EXISTS notes;
        `);
        await seedIfEmpty(db);
        currentVersion = 2;
    }

    await db.execAsync(`PRAGMA user_version = ${currentVersion}`);
}
