import { Text } from '@/ui/common/text';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import type { Task } from '@/db/tasks';
import { Card } from '@/ui/common/card';

type TaskItemProps = {
    task: Task;
    onToggle?: (task: Task) => void;
    onDelete?: (task: Task) => void;
};

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
    return (
        <Card className="gap-2">
            <Pressable
                onPress={() => onToggle?.(task)}
                disabled={!onToggle}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: task.done }}
                className="flex-row items-start gap-2 active:opacity-70"
            >
                <Icon
                    name={task.done ? 'checkmark-circle' : 'ellipse-outline'}
                    size={20}
                    className={
                        task.done
                            ? 'text-brand-green-dark dark:text-brand-green-soft'
                            : 'text-ink-muted dark:text-ink-muted-dark'
                    }
                />
                <Text
                    className={
                        task.done
                            ? 'flex-1 text-base text-ink-muted line-through dark:text-ink-muted-dark'
                            : 'flex-1 text-base text-ink dark:text-ink-dark'
                    }
                >
                    {task.title}
                </Text>
            </Pressable>

            {onDelete ? (
                <View className="flex-row justify-end">
                    <Pressable
                        onPress={() => onDelete(task)}
                        accessibilityRole="button"
                        accessibilityLabel={`Eliminar ${task.title}`}
                        className="flex-row items-center gap-1 active:opacity-70"
                    >
                        <Icon
                            name="trash-outline"
                            size={16}
                            className="text-red-600 dark:text-red-400"
                        />
                        <Text className="text-sm font-medium text-red-600 dark:text-red-400">
                            Eliminar
                        </Text>
                    </Pressable>
                </View>
            ) : null}
        </Card>
    );
}
