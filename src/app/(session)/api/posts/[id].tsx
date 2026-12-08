import { Text } from '@/ui/common/text';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { usePost } from '@/hooks/session/posts/use-posts';
import { Screen } from '@/layout/common/screen';
import { Card } from '@/ui/common/card';
import { EmptyState } from '@/ui/common/empty-state';

export default function PostDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const postId = Number(id);
    const { data, error, isError, isLoading } = usePost(postId);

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
                {isLoading ? (
                    <ActivityIndicator color="#009a22" />
                ) : isError ? (
                    <Text className="text-sm text-red-600 dark:text-red-400">
                        {error instanceof Error ? error.message : 'No se pudo cargar el post.'}
                    </Text>
                ) : !data ? (
                    <EmptyState icon="document-text-outline" title="Post no encontrado" />
                ) : (
                    <Card className="gap-3">
                        <Text className="text-xs font-semibold tracking-wide text-ink-muted uppercase dark:text-ink-muted-dark">
                            Post #{data.id}
                        </Text>
                        <Text className="text-xl font-bold text-ink dark:text-ink-dark">
                            {data.title}
                        </Text>
                        <Text className="text-base leading-6 text-ink-muted dark:text-ink-muted-dark">
                            {data.body}
                        </Text>
                    </Card>
                )}
            </ScrollView>
        </Screen>
    );
}
