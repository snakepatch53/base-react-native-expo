import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ApiSessionUser = {
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    image?: string;
};

type ApiSessionState = {
    accessToken: string | null;
    refreshToken: string | null;
    user: ApiSessionUser | null;
    signIn: (session: { accessToken: string; refreshToken: string; user: ApiSessionUser }) => void;
    signOut: () => void;
};

/**
 * Sesión de la API de demostración (DummyJSON).
 *
 * Es independiente de la sesión local de la app. El token se guarda en
 * `kv-store` para que funcione en web; en producción usar SecureStore o
 * cookies HttpOnly.
 */
export const useApiSession = create<ApiSessionState>()(
    persist(
        (set) => ({
            accessToken: null,
            refreshToken: null,
            user: null,
            signIn: (session) => set(session),
            signOut: () => set({ accessToken: null, refreshToken: null, user: null }),
        }),
        {
            name: 'api-session',
            storage: createJSONStorage(() => Storage),
            partialize: (state) => ({
                accessToken: state.accessToken,
                refreshToken: state.refreshToken,
                user: state.user,
            }),
        },
    ),
);
