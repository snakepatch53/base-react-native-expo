import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { usePost, usePosts } from '../use-posts';

function createWrapper() {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false, gcTime: 0 },
        },
    });

    return function Wrapper({ children }: PropsWithChildren) {
        return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    };
}

function jsonResponse(body: unknown, status = 200) {
    return {
        ok: status >= 200 && status < 300,
        status,
        text: async () => JSON.stringify(body),
    } as Response;
}

describe('usePosts', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('devuelve la lista de posts', async () => {
        jest.spyOn(globalThis, 'fetch').mockResolvedValue(
            jsonResponse([{ userId: 1, id: 1, title: 'Hola', body: 'Mundo' }]),
        );

        const { result } = await renderHook(() => usePosts(), {
            wrapper: createWrapper(),
        });

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toHaveLength(1);
        expect(result.current.data?.[0]?.title).toBe('Hola');
    });

    it('expone el error cuando la API falla', async () => {
        jest.spyOn(globalThis, 'fetch').mockResolvedValue(
            jsonResponse({ message: 'No autorizado' }, 401),
        );

        const { result } = await renderHook(() => usePosts(), {
            wrapper: createWrapper(),
        });

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error).toMatchObject({
            name: 'ApiError',
            status: 401,
            message: 'No autorizado',
        });
    });

    it('no consulta el detalle si el id no es válido', async () => {
        const fetchMock = jest.spyOn(globalThis, 'fetch');

        const { result } = await renderHook(() => usePost(Number.NaN), {
            wrapper: createWrapper(),
        });

        expect(result.current.fetchStatus).toBe('idle');
        expect(fetchMock).not.toHaveBeenCalled();
    });
});
