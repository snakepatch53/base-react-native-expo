import type { SQLiteDatabase } from 'expo-sqlite';

export type User = {
    id: number;
    name: string;
    email: string;
};

type UserRow = {
    id: number;
    name: string;
    email: string;
};

export async function listUsers(db: SQLiteDatabase): Promise<User[]> {
    return db.getAllAsync<UserRow>(
        'SELECT id, name, email FROM users ORDER BY name COLLATE NOCASE',
    );
}

export async function getUserById(db: SQLiteDatabase, id: number): Promise<User | null> {
    return db.getFirstAsync<UserRow>('SELECT id, name, email FROM users WHERE id = ?', id);
}
