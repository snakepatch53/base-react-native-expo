import { ActivityIndicator, ScrollView, Text } from 'react-native';

import { ThemeToggle } from '@/components/common/theme-toggle';
import { Screen, ScreenHeader } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { TaskForm } from '@/features/tasks/components/task-form';
import { TaskItem } from '@/features/tasks/components/task-item';
import { useTasks } from '@/features/tasks/hooks/use-tasks';
import { useSession } from '@/stores/session';

export default function MyTasksScreen() {
    const user = useSession((state) => state.user);
    const userId = user?.id ?? 0;
    const { tasks, loading, saving, error, addTask, toggleTask, removeTask } = useTasks(userId);

    if (!user) {
        return null;
    }

    return (
        <Screen>
            <ScreenHeader
                title="Mis tareas"
                subtitle={`${user.name} · ${user.email}`}
                action={<ThemeToggle />}
            />

            <ScrollView
                className="flex-1"
                contentContainerClassName="mx-auto w-full max-w-3xl gap-3 px-4 pt-4 pb-8"
                keyboardShouldPersistTaps="handled"
            >
                <TaskForm onSubmit={addTask} saving={saving} />

                {error ? (
                    <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text>
                ) : null}

                {loading ? (
                    <ActivityIndicator color="#009a22" />
                ) : tasks.length === 0 ? (
                    <EmptyState
                        icon="checkbox-outline"
                        title="Sin tareas"
                        description="Agrega tu primera tarea arriba."
                    />
                ) : (
                    tasks.map((task) => (
                        <TaskItem
                            key={task.id}
                            task={task}
                            onToggle={(current) => toggleTask(current.id, !current.done)}
                            onDelete={(current) => removeTask(current.id)}
                        />
                    ))
                )}
            </ScrollView>
        </Screen>
    );
}
