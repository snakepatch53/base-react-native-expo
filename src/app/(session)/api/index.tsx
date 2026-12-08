import { Text } from '@/ui/common/text';
import { Link } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { Screen, ScreenHeader } from '@/layout/common/screen';
import { Card } from '@/ui/common/card';

const demos = [
    {
        href: '/api/posts',
        icon: 'document-text-outline',
        title: 'Posts',
        description: 'Lista y detalle desde JSONPlaceholder con TanStack Query.',
    },
    {
        href: '/api/auth',
        icon: 'key-outline',
        title: 'Auth API',
        description: 'Login con token usando DummyJSON.',
    },
] as const;

export default function ApiHubScreen() {
    return (
        <Screen>
            <ScreenHeader
                title="API"
                subtitle="Consumo remoto con TanStack Query."
                action={<ThemeToggle />}
            />

            <ScrollView
                className="flex-1"
                contentContainerClassName="mx-auto w-full max-w-3xl gap-3 px-4 pt-4 pb-8"
            >
                {demos.map((demo) => (
                    <Link key={demo.href} href={demo.href} asChild>
                        <Pressable accessibilityRole="button" className="active:opacity-70">
                            <Card className="flex-row items-center gap-3">
                                <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-green-soft dark:bg-white/10">
                                    <Icon
                                        name={demo.icon}
                                        size={20}
                                        className="text-brand-green-dark dark:text-brand-green-soft"
                                    />
                                </View>

                                <View className="flex-1">
                                    <Text className="text-base font-semibold text-ink dark:text-ink-dark">
                                        {demo.title}
                                    </Text>
                                    <Text className="text-sm text-ink-muted dark:text-ink-muted-dark">
                                        {demo.description}
                                    </Text>
                                </View>

                                <Icon
                                    name="chevron-forward"
                                    size={18}
                                    className="text-ink-muted dark:text-ink-muted-dark"
                                />
                            </Card>
                        </Pressable>
                    </Link>
                ))}

                <Text className="text-center text-xs text-ink-muted dark:text-ink-muted-dark">
                    Datos de demostración de JSONPlaceholder y DummyJSON.
                </Text>
            </ScrollView>
        </Screen>
    );
}
