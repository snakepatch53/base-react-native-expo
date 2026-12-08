import { Text } from '@/ui/common/text';
import { Link } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView } from 'react-native';

import { ThemeToggle } from '@/components/common/theme-toggle';
import { UserCard } from '@/features/session/users/index/user-card';
import { useUsers } from '@/hooks/session/users/use-users';
import { Screen, ScreenHeader } from '@/layout/common/screen';
import { EmptyState } from '@/ui/common/empty-state';

export default function UsersScreen() {
    const { users, loading, error } = useUsers();

    return (
        <Screen>
            <ScreenHeader
                title="Usuarios"
                subtitle="Selecciona un usuario para ver sus tareas."
                action={<ThemeToggle />}
            />

            <ScrollView
                className="flex-1"
                contentContainerClassName="mx-auto w-full max-w-3xl gap-3 px-4 pt-4 pb-8"
            >
                {loading ? (
                    <ActivityIndicator color="#009a22" />
                ) : error ? (
                    <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text>
                ) : users.length === 0 ? (
                    <EmptyState
                        icon="people-outline"
                        title="Sin usuarios"
                        description="Las cuentas de demostración se crean al iniciar la base de datos."
                    />
                ) : (
                    users.map((user) => (
                        <Link
                            key={user.id}
                            href={{
                                pathname: '/users/[id]',
                                params: { id: String(user.id) },
                            }}
                            asChild
                        >
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Ver tareas de ${user.name}`}
                                className="active:opacity-70"
                            >
                                <UserCard user={user} />
                            </Pressable>
                        </Link>
                    ))
                )}
            </ScrollView>
        </Screen>
    );
}
