import '@/global.css';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { type PropsWithChildren, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { useResolveClassNames } from 'uniwind';

import AppTabs from '@/components/app-tabs';
import { DATABASE_NAME, migrateDbIfNeeded } from '@/db/migrations';

SplashScreen.preventAutoHideAsync();

function AppReady({ children }: PropsWithChildren) {
    useEffect(() => {
        SplashScreen.hideAsync();
    }, []);

    return <>{children}</>;
}

export default function TabLayout() {
    const [fontsLoaded] = useFonts({
        Ionicons: require('@react-native-vector-icons/ionicons/fonts/Ionicons.ttf'),
    });
    const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
    const surface = useResolveClassNames('bg-surface dark:bg-surface-dark') as {
        backgroundColor?: string;
    };
    const ink = useResolveClassNames('text-ink dark:text-ink-dark') as { color?: string };
    const border = useResolveClassNames('border-black/10 dark:border-white/10') as {
        borderColor?: string;
    };

    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    const navigationTheme = {
        ...base,
        colors: {
            ...base.colors,
            background: surface.backgroundColor ?? base.colors.background,
            card: surface.backgroundColor ?? base.colors.card,
            text: ink.color ?? base.colors.text,
            border: border.borderColor ?? base.colors.border,
            primary: '#009a22',
        },
    };

    return (
        <ThemeProvider value={navigationTheme}>
            <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
                {fontsLoaded ? (
                    <AppReady>
                        <AppTabs />
                    </AppReady>
                ) : null}
            </SQLiteProvider>
        </ThemeProvider>
    );
}
