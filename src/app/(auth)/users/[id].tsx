import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/layout/screen';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { TaskItem } from '@/features/tasks/components/task-item';
import { useTasks } from '@/features/tasks/hooks/use-tasks';
import { useUser } from '@/features/users/hooks/use-user';

export default function UserDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const userId = Number(id);
    const { user, loading, error } = useUser(userId);
    const { tasks, loading: tasksLoading } = useTasks(userId);

    return (
        <Screen>
            <View className="mx-auto w-full max-w-3xl flex-row items-center gap-3 px-4 pt-6">
                <Pressable
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Volver"
                    className="h-9 w-9 items-center justify-center rounded-full border border-black/5 bg-white/80 active:opacity-70 dark:border-white/10 dark:bg-white/10"
                >
                    <Icon name="chevron-back" size={20} className="text-ink dark:text-ink-dark" />
                </Pressable>

                <Text className="flex-1 text-2xl font-bold text-brand-navy dark:text-white">
                    Detalle
                </Text>

                <ThemeToggle />
            </View>

            <ScrollView
                className="flex-1"
                contentContainerClassName="mx-auto w-full max-w-3xl gap-3 px-4 pt-4 pb-8"
            >
                {loading ? (
                    <ActivityIndicator color="#009a22" />
                ) : error ? (
                    <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text>
                ) : !user ? (
                    <EmptyState icon="person-outline" title="Usuario no encontrado" />
                ) : (
                    <>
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

                        <Text className="mt-2 text-sm font-semibold tracking-wide text-ink-muted uppercase dark:text-ink-muted-dark">
                            Tareas
                        </Text>

                        {tasksLoading ? (
                            <ActivityIndicator color="#009a22" />
                        ) : tasks.length === 0 ? (
                            <EmptyState
                                icon="checkbox-outline"
                                title="Sin tareas"
                                description="Este usuario todavía no tiene tareas."
                            />
                        ) : (
                            tasks.map((task) => <TaskItem key={task.id} task={task} />)
                        )}
                    </>
                )}
            </ScrollView>
        </Screen>
    );
}
