import { Link } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, Text } from 'react-native';

import { Screen, ScreenHeader } from '@/components/layout/screen';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { EmptyState } from '@/components/ui/empty-state';
import { UserCard } from '@/features/users/components/user-card';
import { useUsers } from '@/features/users/hooks/use-users';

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
