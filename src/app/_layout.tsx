import '@/global.css';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { type PropsWithChildren, useEffect, useState } from 'react';
import { useColorScheme, View } from 'react-native';
import { useResolveClassNames } from 'uniwind';

import { createQueryClient } from '@/api/query-client';
import { DATABASE_NAME, migrateDbIfNeeded } from '@/db/migrations';
import { useSessionHydrated } from '@/hooks/common/use-session-hydrated';
import { useSession } from '@/stores/session';

SplashScreen.preventAutoHideAsync();

function AppReady({ children }: PropsWithChildren) {
    useEffect(() => {
        SplashScreen.hideAsync();
    }, []);

    return <>{children}</>;
}

export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts([
        {
            fontFamily: 'Inter',
            fontDefinitions: [
                { path: Inter_400Regular, weight: 400 },
                { path: Inter_500Medium, weight: 500 },
                { path: Inter_600SemiBold, weight: 600 },
                { path: Inter_700Bold, weight: 700 },
            ],
        },
        {
            fontFamily: 'Ionicons',
            fontDefinitions: [
                {
                    path: require('@react-native-vector-icons/ionicons/fonts/Ionicons.ttf'),
                    weight: 400,
                },
            ],
        },
    ]);
    const hydrated = useSessionHydrated();
    const user = useSession((state) => state.user);
    const [queryClient] = useState(() => createQueryClient());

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

    const ready = (fontsLoaded || fontError) && hydrated;

    return (
        <View className="flex-1 items-center justify-center web:bg-zinc-200 web:sm:p-6 dark:web:bg-zinc-900">
            <View className="relative w-full flex-1 overflow-hidden bg-surface dark:bg-surface-dark web:sm:h-211 web:sm:max-h-[calc(100vh-3rem)] web:sm:w-107.5 web:sm:max-w-107.5 web:sm:shrink-0 web:sm:grow-0 web:sm:basis-auto web:sm:rounded-[2.5rem] web:sm:border-8 web:sm:border-zinc-800 web:sm:shadow-2xl">
                <QueryClientProvider client={queryClient}>
                    <ThemeProvider value={navigationTheme}>
                        <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
                            {ready ? (
                                <AppReady>
                                    <Stack screenOptions={{ headerShown: false }}>
                                        <Stack.Screen name="index" />

                                        <Stack.Protected guard={!user} redirectTo="/users">
                                            <Stack.Screen name="(guest)" />
                                        </Stack.Protected>

                                        <Stack.Protected guard={!!user} redirectTo="/login">
                                            <Stack.Screen name="(session)" />
                                        </Stack.Protected>
                                    </Stack>
                                </AppReady>
                            ) : null}
                        </SQLiteProvider>
                    </ThemeProvider>
                </QueryClientProvider>
            </View>
        </View>
    );
}
