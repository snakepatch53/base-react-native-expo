import { createApiClient } from '@/api/client';

const POSTS_BASE_URL =
    process.env.EXPO_PUBLIC_POSTS_API_URL ?? 'https://jsonplaceholder.typicode.com';

export const postsApi = createApiClient(POSTS_BASE_URL);

export type Post = {
    userId: number;
    id: number;
    title: string;
    body: string;
};

export const postKeys = {
    all: ['posts'] as const,
    detail: (id: number) => ['posts', id] as const,
};

export function fetchPosts(): Promise<Post[]> {
    return postsApi<Post[]>('/posts?_limit=20');
}

export function fetchPost(id: number): Promise<Post> {
    return postsApi<Post>(`/posts/${id}`);
}
