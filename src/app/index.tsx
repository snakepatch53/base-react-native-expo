import { router } from 'expo-router';
import { Image, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { ThemeToggle } from '@/components/theme-toggle';
import { Icon } from '@/components/icon';

const features = ['Expo 58', 'Uniwind', 'SQLite', 'Expo Router'];

export default function HomeScreen() {
    return (
        <ScrollView
            className="flex-1 bg-surface dark:bg-surface-dark"
            contentContainerClassName="grow justify-center px-6 py-12 web:pt-24"
        >
            <View className="mx-auto w-full max-w-3xl items-center gap-8">
                {Platform.OS !== 'web' && (
                    <View className="w-full flex-row justify-end">
                        <ThemeToggle />
                    </View>
                )}
                <View className="rounded-4xl border border-black/5 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-brand-green">
                    <Image
                        source={require('@/assets/images/ist-logo.png')}
                        className="h-40 w-40 dark:hidden"
                        resizeMode="contain"
                        accessibilityLabel="Logo del Instituto Superior Tecnológico Sucúa"
                    />
                    <Image
                        source={require('@/assets/images/ist-logo-white.png')}
                        className="hidden h-40 w-40 dark:block"
                        resizeMode="contain"
                        accessibilityLabel="Logo del Instituto Superior Tecnológico Sucúa"
                    />
                </View>

                <View className="items-center gap-3">
                    <Text className="text-center text-xs font-semibold tracking-[0.2em] text-brand-navy uppercase dark:text-brand-green-soft">
                        Instituto Superior Tecnológico
                    </Text>

                    <Text className="text-center text-5xl font-bold text-brand-navy dark:text-white">
                        Sucúa
                    </Text>

                    <Text className="text-center text-lg font-semibold text-ink dark:text-ink-dark">
                        Desarrollo de Software
                    </Text>
                </View>

                <Text className="max-w-xl text-center text-base leading-7 text-balance text-ink-muted dark:text-ink-muted-dark">
                    Base para aprender a construir aplicaciones móviles con Expo, Tailwind y SQLite.
                </Text>

                <View className="flex-row flex-wrap items-center justify-center gap-2">
                    {features.map((feature) => (
                        <View
                            key={feature}
                            className="rounded-full bg-brand-green-soft px-3 py-1 dark:bg-white/10"
                        >
                            <Text className="text-xs font-semibold text-brand-green-dark dark:text-brand-green-soft">
                                {feature}
                            </Text>
                        </View>
                    ))}
                </View>

                <Pressable
                    onPress={() => router.push('/notes')}
                    accessibilityRole="button"
                    className="flex-row items-center gap-2 rounded-full bg-brand-green-dark px-8 py-4 active:bg-brand-green"
                >
                    <Text className="text-base font-semibold text-white">Abrir notas</Text>
                    <Icon name="arrow-forward" size={18} color="#ffffff" />
                </Pressable>

                <Text className="max-w-lg text-center text-xs leading-5 text-ink-muted dark:text-ink-muted-dark">
                    Formando profesionales de excelencia para el desarrollo tecnológico y social de
                    la Amazonía ecuatoriana desde 1995.
                </Text>
            </View>
        </ScrollView>
    );
}
