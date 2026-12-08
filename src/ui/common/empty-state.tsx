import { Text } from '@/ui/common/text';
import type { IoniconsIconName } from '@react-native-vector-icons/ionicons';
import { View } from 'react-native';

import { Icon } from '@/components/common/icon';

type EmptyStateProps = {
    icon: IoniconsIconName;
    title: string;
    description?: string;
};

export function EmptyState({ icon, title, description }: EmptyStateProps) {
    return (
        <View className="items-center gap-2 py-8">
            <Icon name={icon} size={32} className="text-ink-muted dark:text-ink-muted-dark" />
            <Text className="text-base font-semibold text-ink dark:text-ink-dark">{title}</Text>
            {description ? (
                <Text className="max-w-xs text-center text-sm text-ink-muted dark:text-ink-muted-dark">
                    {description}
                </Text>
            ) : null}
        </View>
    );
}
