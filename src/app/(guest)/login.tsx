import { Image, ScrollView, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { LoginForm } from '@/features/auth/components/login-form';

export default function LoginScreen() {
    return (
        <Screen>
            <ScrollView
                className="flex-1"
                contentContainerClassName="grow justify-center px-6 pt-12 pb-8"
            >
                <View className="mx-auto w-full max-w-sm gap-6">
                    <View className="flex-row justify-end">
                        <ThemeToggle />
                    </View>

                    <View className="items-center gap-2">
                        <Image
                            source={require('@/assets/images/ist-logo.png')}
                            className="h-24 w-24 dark:hidden"
                            resizeMode="contain"
                            accessibilityLabel="Logo del Instituto Superior Tecnológico Sucúa"
                        />
                        <Image
                            source={require('@/assets/images/ist-logo-white.png')}
                            className="hidden h-24 w-24 dark:block"
                            resizeMode="contain"
                            accessibilityLabel="Logo del Instituto Superior Tecnológico Sucúa"
                        />
                        <Text className="text-center text-2xl font-bold text-brand-navy dark:text-white">
                            Iniciar sesión
                        </Text>
                        <Text className="text-center text-sm text-ink-muted dark:text-ink-muted-dark">
                            Accede con tu cuenta institucional.
                        </Text>
                    </View>

                    <LoginForm />
                </View>
            </ScrollView>
        </Screen>
    );
}
