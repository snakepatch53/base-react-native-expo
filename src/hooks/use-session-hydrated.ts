import { useEffect, useState } from 'react';

import { useSession } from '@/stores/session';

/**
 * Espera a que Zustand rehidrate la sesión desde SQLite antes de decidir qué
 * rutas mostrar. Sin esto, la app puede redirigir a login justo al recargar.
 */
export function useSessionHydrated() {
    const [hydrated, setHydrated] = useState(() => useSession.persist.hasHydrated());

    useEffect(() => {
        const finish = () => setHydrated(true);
        const unsubscribe = useSession.persist.onFinishHydration(finish);

        if (useSession.persist.hasHydrated()) {
            finish();
        }

        return unsubscribe;
    }, []);

    return hydrated;
}
