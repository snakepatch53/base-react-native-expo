import { Text } from '@/ui/common/text';
import { View } from 'react-native';

import type { Post } from '@/api/posts';
import { Icon } from '@/components/common/icon';
import { Card } from '@/ui/common/card';

export function PostCard({ post }: { post: Post }) {
    return (
        <Card className="flex-row items-start gap-3">
            <View className="flex-1 gap-1">
                <Text
                    className="text-base font-semibold text-ink dark:text-ink-dark"
                    numberOfLines={2}
                >
                    {post.title}
                </Text>
                <Text className="text-sm text-ink-muted dark:text-ink-muted-dark" numberOfLines={2}>
                    {post.body}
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
