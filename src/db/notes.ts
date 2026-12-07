import type { SQLiteDatabase } from 'expo-sqlite';

export type Note = {
    id: number;
    title: string;
    body: string;
    done: boolean;
    createdAt: string;
};

type NoteRow = {
    id: number;
    title: string;
    body: string;
    done: number;
    created_at: string;
};

const SELECT_NOTES = `
    SELECT id, title, body, done, created_at
    FROM notes
`;

function toNote(row: NoteRow): Note {
    return {
        id: row.id,
        title: row.title,
        body: row.body,
        done: row.done === 1,
        createdAt: row.created_at,
    };
}

export async function listNotes(db: SQLiteDatabase): Promise<Note[]> {
    const rows = await db.getAllAsync<NoteRow>(`
        ${SELECT_NOTES}
        ORDER BY done ASC, created_at DESC, id DESC
    `);
    return rows.map(toNote);
}

export async function createNote(
    db: SQLiteDatabase,
    input: { title: string; body?: string },
): Promise<Note> {
    const title = input.title.trim();
    if (!title) {
        throw new Error('El título no puede estar vacío.');
    }

    const result = await db.runAsync(
        'INSERT INTO notes (title, body) VALUES (?, ?)',
        title,
        input.body?.trim() ?? '',
    );

    const row = await db.getFirstAsync<NoteRow>(
        `${SELECT_NOTES} WHERE id = ?`,
        result.lastInsertRowId,
    );
    if (!row) {
        throw new Error('No se pudo leer la nota creada.');
    }

    return toNote(row);
}

export async function updateNote(
    db: SQLiteDatabase,
    id: number,
    input: { title: string; body?: string },
): Promise<void> {
    const title = input.title.trim();
    if (!title) {
        throw new Error('El título no puede estar vacío.');
    }

    await db.runAsync(
        'UPDATE notes SET title = ?, body = ? WHERE id = ?',
        title,
        input.body?.trim() ?? '',
        id,
    );
}

export async function toggleNote(db: SQLiteDatabase, id: number, done: boolean): Promise<void> {
    await db.runAsync('UPDATE notes SET done = ? WHERE id = ?', done ? 1 : 0, id);
}

export async function deleteNote(db: SQLiteDatabase, id: number): Promise<void> {
    await db.runAsync('DELETE FROM notes WHERE id = ?', id);
}
