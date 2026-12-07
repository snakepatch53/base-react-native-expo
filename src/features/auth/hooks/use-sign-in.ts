import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { authenticate } from '@/features/auth/db/auth';
import { useSession } from '@/stores/session';

export function useSignIn() {
    const db = useSQLiteContext();
    const signIn = useSession((state) => state.signIn);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function submit(email: string, password: string) {
        if (!email.trim() || !password) {
            setError('Ingresa correo y contraseña.');
            return false;
        }

        setLoading(true);
        setError(null);

        try {
            const user = await authenticate(db, email, password);

            if (!user) {
                setError('Correo o contraseña incorrectos.');
                return false;
            }

            signIn(user);
            return true;
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'No se pudo iniciar sesión.');
            return false;
        } finally {
            setLoading(false);
        }
    }

    return { submit, loading, error };
}
