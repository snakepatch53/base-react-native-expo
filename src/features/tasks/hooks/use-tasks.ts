import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import {
    createTask,
    deleteTask,
    listTasksByUser,
    toggleTask,
    type Task,
} from '@/features/tasks/db/tasks';

export type { Task };

function toMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

type Result = {
    userId: number;
    tasks: Task[];
    loading: boolean;
};

export function useTasks(userId: number) {
    const db = useSQLiteContext();

    const [result, setResult] = useState<Result>({
        userId,
        tasks: [],
        loading: true,
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Si cambia el usuario, no mostramos las tareas del anterior.
    const loading = result.loading || result.userId !== userId;
    const tasks = result.userId === userId ? result.tasks : [];

    useEffect(() => {
        let active = true;

        listTasksByUser(db, userId)
            .then((rows) => {
                if (active) {
                    setResult({ userId, tasks: rows, loading: false });
                }
            })
            .catch((cause: unknown) => {
                if (active) {
                    setError(toMessage(cause));
                    setResult({ userId, tasks: [], loading: false });
                }
            });

        return () => {
            active = false;
        };
    }, [db, userId]);

    const refresh = useCallback(async () => {
        const rows = await listTasksByUser(db, userId);
        setResult({ userId, tasks: rows, loading: false });
    }, [db, userId]);

    const addTask = useCallback(
        async (title: string) => {
            setSaving(true);
            setError(null);

            try {
                await createTask(db, userId, title);
                await refresh();
                return true;
            } catch (cause) {
                setError(toMessage(cause));
                return false;
            } finally {
                setSaving(false);
            }
        },
        [db, userId, refresh],
    );

    const toggleTaskDone = useCallback(
        async (id: number, done: boolean) => {
            setError(null);

            try {
                await toggleTask(db, id, done);
                await refresh();
                return true;
            } catch (cause) {
                setError(toMessage(cause));
                return false;
            }
        },
        [db, refresh],
    );

    const removeTask = useCallback(
        async (id: number) => {
            setError(null);

            try {
                await deleteTask(db, id);
                await refresh();
                return true;
            } catch (cause) {
                setError(toMessage(cause));
                return false;
            }
        },
        [db, refresh],
    );

    return { tasks, loading, saving, error, addTask, toggleTask: toggleTaskDone, removeTask };
}
