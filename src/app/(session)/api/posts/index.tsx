import { Text } from '@/ui/common/text';
import { Link, router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { PostCard } from '@/features/session/api/posts/index/post-card';
import { usePosts } from '@/hooks/session/posts/use-posts';
import { Screen } from '@/layout/common/screen';
import { Button } from '@/ui/common/button';
import { EmptyState } from '@/ui/common/empty-state';

export default function PostsScreen() {
    const { data, error, isError, isLoading, isRefetching, refetch } = usePosts();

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
                    Posts
                </Text>

                <ThemeToggle />
            </View>

            <FlatList
                className="flex-1"
                data={data ?? []}
                keyExtractor={(item) => String(item.id)}
                contentContainerClassName="mx-auto w-full max-w-3xl gap-3 px-4 pt-4 pb-8"
                refreshing={isRefetching}
                onRefresh={refetch}
                ListEmptyComponent={
                    isLoading ? (
                        <ActivityIndicator color="#009a22" />
                    ) : isError ? (
                        <View className="items-center gap-3 py-8">
                            <Text className="text-center text-sm text-red-600 dark:text-red-400">
                                {error instanceof Error
                                    ? error.message
                                    : 'No se pudieron cargar los posts.'}
                            </Text>
                            <Button variant="secondary" onPress={() => refetch()}>
                                Reintentar
                            </Button>
                        </View>
                    ) : (
                        <EmptyState
                            icon="document-text-outline"
                            title="Sin posts"
                            description="La API no devolvió resultados."
                        />
                    )
                }
                renderItem={({ item }) => (
                    <Link
                        href={{
                            pathname: '/api/posts/[id]',
                            params: { id: String(item.id) },
                        }}
                        asChild
                    >
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Abrir ${item.title}`}
                            className="active:opacity-70"
                        >
                            <PostCard post={item} />
                        </Pressable>
                    </Link>
                )}
            />
        </Screen>
    );
}
