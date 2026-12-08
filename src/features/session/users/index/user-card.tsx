import { Text } from '@/ui/common/text';
import { View } from 'react-native';

import { Icon } from '@/components/common/icon';
import type { User } from '@/db/users';
import { Avatar } from '@/ui/common/avatar';
import { Card } from '@/ui/common/card';

export function UserCard({ user }: { user: User }) {
    return (
        <Card className="flex-row items-center gap-3">
            <Avatar name={user.name} />

            <View className="flex-1">
                <Text className="text-base font-semibold text-ink dark:text-ink-dark">
                    {user.name}
                </Text>
                <Text className="text-sm text-ink-muted dark:text-ink-muted-dark">
                    {user.email}
                </Text>
            </View>

            <Icon
                name="chevron-forward"
                size={18}
                className="text-ink-muted dark:text-ink-muted-dark"
            />
        </Card>
    );
}
