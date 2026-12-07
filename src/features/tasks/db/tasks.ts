import type { SQLiteDatabase } from 'expo-sqlite';

export type Task = {
    id: number;
    userId: number;
    title: string;
    done: boolean;
    createdAt: string;
};

type TaskRow = {
    id: number;
    user_id: number;
    title: string;
    done: number;
    created_at: string;
};

const SELECT_TASKS = `
    SELECT id, user_id, title, done, created_at
    FROM tasks
`;

function toTask(row: TaskRow): Task {
    return {
        id: row.id,
        userId: row.user_id,
        title: row.title,
        done: row.done === 1,
        createdAt: row.created_at,
    };
}

export async function listTasksByUser(db: SQLiteDatabase, userId: number): Promise<Task[]> {
    const rows = await db.getAllAsync<TaskRow>(
        `${SELECT_TASKS} WHERE user_id = ? ORDER BY done ASC, created_at DESC, id DESC`,
        userId,
    );
    return rows.map(toTask);
}

export async function createTask(db: SQLiteDatabase, userId: number, title: string): Promise<void> {
    const trimmed = title.trim();
    if (!trimmed) {
        throw new Error('La tarea no puede estar vacía.');
    }

    await db.runAsync('INSERT INTO tasks (user_id, title) VALUES (?, ?)', userId, trimmed);
}

export async function toggleTask(db: SQLiteDatabase, id: number, done: boolean): Promise<void> {
    await db.runAsync('UPDATE tasks SET done = ? WHERE id = ?', done ? 1 : 0, id);
}

export async function deleteTask(db: SQLiteDatabase, id: number): Promise<void> {
    await db.runAsync('DELETE FROM tasks WHERE id = ?', id);
}
