import { useQuery } from '@tanstack/react-query';

import { fetchPost, fetchPosts, postKeys } from '@/api/posts';

export function usePosts() {
    return useQuery({
        queryKey: postKeys.all,
        queryFn: fetchPosts,
    });
}

export function usePost(id: number) {
    return useQuery({
        queryKey: postKeys.detail(id),
        queryFn: () => fetchPost(id),
        enabled: Number.isFinite(id),
    });
}
