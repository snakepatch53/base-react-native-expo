import { Text } from '@/ui/common/text';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { TaskItem } from '@/components/session/tasks/task-item';
import { useTasks } from '@/hooks/session/tasks/use-tasks';
import { useUser } from '@/hooks/session/users/use-user';
import { Screen } from '@/layout/common/screen';
import { Avatar } from '@/ui/common/avatar';
import { Card } from '@/ui/common/card';
import { EmptyState } from '@/ui/common/empty-state';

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
