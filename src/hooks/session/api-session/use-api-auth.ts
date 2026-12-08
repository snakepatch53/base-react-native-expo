import { useMutation, useQuery } from '@tanstack/react-query';

import { fetchMe, loginWithApi } from '@/api/auth';
import { useApiSession } from '@/stores/api-session';

export function useApiLogin() {
    const signIn = useApiSession((state) => state.signIn);

    return useMutation({
        mutationFn: ({ username, password }: { username: string; password: string }) =>
            loginWithApi(username, password),
        onSuccess: (data) => {
            signIn({
                accessToken: data.accessToken,
                refreshToken: data.refreshToken,
                user: {
                    id: data.id,
                    username: data.username,
                    email: data.email,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    image: data.image,
                },
            });
        },
    });
}

export function useApiMe(token: string | null) {
    return useQuery({
        queryKey: ['api-me', token],
        queryFn: () => fetchMe(token!),
        enabled: Boolean(token),
        retry: false,
    });
}
