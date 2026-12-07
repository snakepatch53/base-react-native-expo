import { Pressable } from 'react-native';
import { Uniwind, useUniwind } from 'uniwind';

import { Icon } from './icon';

const order = ['light', 'dark', 'system'] as const;

const labels = {
    light: 'claro',
    dark: 'oscuro',
    system: 'sistema',
} as const;

const icons = {
    light: 'sunny',
    dark: 'moon',
    system: 'desktop',
} as const;

export function ThemeToggle() {
    const { theme, hasAdaptiveThemes } = useUniwind();
    const current = hasAdaptiveThemes ? 'system' : theme === 'dark' ? 'dark' : 'light';
    const next = order[(order.indexOf(current) + 1) % order.length];

    return (
        <Pressable
            onPress={() => Uniwind.setTheme(next)}
            accessibilityRole="button"
            accessibilityLabel={`Tema ${labels[current]}. Cambiar a ${labels[next]}`}
            className="h-9 w-9 items-center justify-center rounded-full border border-black/5 bg-white/80 active:opacity-70 dark:border-white/10 dark:bg-white/10"
        >
            <Icon name={icons[current]} size={18} />
        </Pressable>
    );
}
