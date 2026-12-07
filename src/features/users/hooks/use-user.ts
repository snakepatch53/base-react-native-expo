import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { getUserById, type User } from '@/features/users/db/users';

type Result = {
    id: number;
    user: User | null;
    loading: boolean;
};

export function useUser(id: number) {
    const db = useSQLiteContext();

    const [result, setResult] = useState<Result>({ id, user: null, loading: true });
    const [error, setError] = useState<string | null>(null);

    const loading = result.loading || result.id !== id;
    const user = result.id === id ? result.user : null;

    useEffect(() => {
        let active = true;

        getUserById(db, id)
            .then((row) => {
                if (active) {
                    setResult({ id, user: row, loading: false });
                }
            })
            .catch((cause: unknown) => {
                if (active) {
                    setError(cause instanceof Error ? cause.message : 'No se pudo cargar.');
                    setResult({ id, user: null, loading: false });
                }
            });

        return () => {
            active = false;
        };
    }, [db, id]);

    return { user, loading, error };
}
