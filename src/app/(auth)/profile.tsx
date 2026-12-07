import { ScrollView, Text, View } from 'react-native';

import { Screen, ScreenHeader } from '@/components/layout/screen';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSession } from '@/stores/session';

export default function ProfileScreen() {
    const user = useSession((state) => state.user);
    const signOut = useSession((state) => state.signOut);

    if (!user) {
        return null;
    }

    return (
        <Screen>
            <ScreenHeader
                title="Perfil"
                subtitle="Sesión local de demostración."
                action={<ThemeToggle />}
            />

            <ScrollView
                className="flex-1"
                contentContainerClassName="mx-auto w-full max-w-3xl gap-4 px-4 pt-4 pb-8"
            >
                <Card className="flex-row items-center gap-3">
                    <Avatar name={user.name} size={56} />
                    <View className="flex-1">
                        <Text className="text-lg font-bold text-ink dark:text-ink-dark">
                            {user.name}
                        </Text>
                        <Text className="text-sm text-ink-muted dark:text-ink-muted-dark">
                            {user.email}
                        </Text>
                    </View>
                </Card>

                <Button variant="danger" onPress={signOut}>
                    Cerrar sesión
                </Button>

                <Text className="text-center text-xs text-ink-muted dark:text-ink-muted-dark">
                    La sesión se guarda localmente para la demo. En producción la autenticación va
                    en un backend.
                </Text>
            </ScrollView>
        </Screen>
    );
}
