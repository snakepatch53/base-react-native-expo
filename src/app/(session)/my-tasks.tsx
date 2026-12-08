import { Text } from '@/ui/common/text';
import { ActivityIndicator, ScrollView } from 'react-native';

import { ThemeToggle } from '@/components/common/theme-toggle';
import { TaskItem } from '@/components/session/tasks/task-item';
import { TaskForm } from '@/features/session/my-tasks/task-form';
import { useTasks } from '@/hooks/session/tasks/use-tasks';
import { Screen, ScreenHeader } from '@/layout/common/screen';
import { useSession } from '@/stores/session';
import { EmptyState } from '@/ui/common/empty-state';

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
