import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import { listUsers, type User } from '@/features/users/db/users';

export type { User };

export function useUsers() {
    const db = useSQLiteContext();

    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;

        listUsers(db)
            .then((rows) => {
                if (active) {
                    setUsers(rows);
                }
            })
            .catch((cause: unknown) => {
                if (active) {
                    setError(cause instanceof Error ? cause.message : 'No se pudo cargar.');
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [db]);

    const refresh = useCallback(async () => {
        setUsers(await listUsers(db));
    }, [db]);

    return { users, loading, error, refresh };
}
