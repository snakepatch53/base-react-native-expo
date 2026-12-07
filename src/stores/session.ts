import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type SessionUser = {
    id: number;
    name: string;
    email: string;
};

type SessionState = {
    user: SessionUser | null;
    signIn: (user: SessionUser) => void;
    signOut: () => void;
};

/**
 * Sesión global. Solo guardamos el usuario público (id, nombre, email); el
 * hash de la contraseña nunca sale de SQLite.
 */
export const useSession = create<SessionState>()(
    persist(
        (set) => ({
            user: null,
            signIn: (user) => set({ user }),
            signOut: () => set({ user: null }),
        }),
        {
            name: 'session',
            storage: createJSONStorage(() => Storage),
            partialize: (state) => ({ user: state.user }),
        },
    ),
);
