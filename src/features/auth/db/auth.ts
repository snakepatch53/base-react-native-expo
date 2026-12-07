import type { SQLiteDatabase } from 'expo-sqlite';

import { hashPassword } from '@/lib/crypto';
import type { SessionUser } from '@/stores/session';

type AuthRow = {
    id: number;
    name: string;
    email: string;
    password_hash: string;
    salt: string;
};

/**
 * Autenticación local de demostración.
 *
 * En una app real esto ocurre en el backend. Aquí comparamos el hash de la
 * contraseña con el guardado en SQLite.
 */
export async function authenticate(
    db: SQLiteDatabase,
    email: string,
    password: string,
): Promise<SessionUser | null> {
    const row = await db.getFirstAsync<AuthRow>(
        'SELECT id, name, email, password_hash, salt FROM users WHERE lower(email) = lower(?)',
        email.trim(),
    );

    if (!row) {
        return null;
    }

    const hash = await hashPassword(password, row.salt);
    if (hash !== row.password_hash) {
        return null;
    }

    return { id: row.id, name: row.name, email: row.email };
}
