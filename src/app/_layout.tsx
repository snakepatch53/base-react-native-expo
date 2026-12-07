import '@/global.css';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Tabs, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { type PropsWithChildren, useEffect } from 'react';
import { useColorScheme, View } from 'react-native';
import { useResolveClassNames } from 'uniwind';
import { Icon } from '@/components/icon';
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

    const activeTint = scheme === 'dark' ? '#e6f5ea' : '#007a1b';
    const inactiveTint = scheme === 'dark' ? '#9aa4b2' : '#5b6472';

    return (
        <View className="flex-1 items-center justify-center web:bg-zinc-200 web:sm:p-6 dark:web:bg-zinc-900">
            <View className="relative w-full flex-1 overflow-hidden bg-surface dark:bg-surface-dark web:sm:h-211 web:sm:max-h-[calc(100vh-3rem)] web:sm:w-107.5 web:sm:max-w-107.5 web:sm:shrink-0 web:sm:grow-0 web:sm:basis-auto web:sm:rounded-[2.5rem] web:sm:border-8 web:sm:border-zinc-800 web:sm:shadow-2xl">
                <ThemeProvider value={navigationTheme}>
                    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
                        {fontsLoaded ? (
                            <AppReady>
                                <Tabs
                                    screenOptions={{
                                        headerShown: false,
                                        tabBarLabelPosition: 'below-icon',
                                        tabBarActiveTintColor: activeTint,
                                        tabBarInactiveTintColor: inactiveTint,
                                        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
                                        tabBarStyle: {
                                            backgroundColor: surface.backgroundColor,
                                            borderTopColor: border.borderColor,
                                        },
                                    }}
                                >
                                    <Tabs.Screen
                                        name="index"
                                        options={{
                                            title: 'Inicio',
                                            tabBarIcon: ({ focused, color }) => (
                                                <Icon
                                                    name={focused ? 'home' : 'home-outline'}
                                                    size={22}
                                                    color={color}
                                                />
                                            ),
                                        }}
                                    />
                                    <Tabs.Screen
                                        name="notes"
                                        options={{
                                            title: 'Notas',
                                            tabBarIcon: ({ focused, color }) => (
                                                <Icon
                                                    name={
                                                        focused
                                                            ? 'document-text'
                                                            : 'document-text-outline'
                                                    }
                                                    size={22}
                                                    color={color}
                                                />
                                            ),
                                        }}
                                    />
                                </Tabs>
                            </AppReady>
                        ) : null}
                    </SQLiteProvider>
                </ThemeProvider>
            </View>
        </View>
    );
}
