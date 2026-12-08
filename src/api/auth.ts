import { createApiClient } from '@/api/client';

const AUTH_BASE_URL = process.env.EXPO_PUBLIC_AUTH_API_URL ?? 'https://dummyjson.com';

export const authApi = createApiClient(AUTH_BASE_URL);

export type ApiUser = {
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    image?: string;
};

export type ApiLoginResponse = ApiUser & {
    accessToken: string;
    refreshToken: string;
};

export function loginWithApi(username: string, password: string) {
    return authApi<ApiLoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password, expiresInMins: 60 }),
    });
}

export function fetchMe(token: string) {
    return authApi<ApiUser>('/auth/me', { token });
}
