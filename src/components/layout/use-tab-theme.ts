import { useColorScheme } from 'react-native';
import { useResolveClassNames } from 'uniwind';

/**
 * Colores de la barra de tabs, compartidos por cualquier layout autenticado.
 */
export function useTabTheme() {
    const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
    const surface = useResolveClassNames('bg-surface dark:bg-surface-dark') as {
        backgroundColor?: string;
    };
    const border = useResolveClassNames('border-black/10 dark:border-white/10') as {
        borderColor?: string;
    };

    return {
        scheme,
        surface: surface.backgroundColor,
        border: border.borderColor,
        activeTint: scheme === 'dark' ? '#e6f5ea' : '#007a1b',
        inactiveTint: scheme === 'dark' ? '#9aa4b2' : '#5b6472',
    };
}
