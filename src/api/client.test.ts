import { ApiError, createApiClient } from '../client';

const api = createApiClient('https://example.test');

function jsonResponse(body: unknown, status = 200) {
    return {
        ok: status >= 200 && status < 300,
        status,
        text: async () => JSON.stringify(body),
    } as Response;
}

describe('createApiClient', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('devuelve el JSON y arma la URL', async () => {
        const fetchMock = jest
            .spyOn(globalThis, 'fetch')
            .mockResolvedValue(jsonResponse({ ok: true }));

        await expect(api('/posts')).resolves.toEqual({ ok: true });
        expect(fetchMock).toHaveBeenCalledWith(
            'https://example.test/posts',
            expect.objectContaining({
                headers: expect.objectContaining({ Accept: 'application/json' }),
            }),
        );
    });

    it('lanza ApiError con status y mensaje del body', async () => {
        jest.spyOn(globalThis, 'fetch').mockResolvedValue(
            jsonResponse({ message: 'No existe' }, 404),
        );

        await expect(api('/nope')).rejects.toMatchObject({
            name: 'ApiError',
            status: 404,
            message: 'No existe',
        });
    });

    it('lanza ApiError cuando falla la red', async () => {
        jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

        await expect(api('/posts')).rejects.toBeInstanceOf(ApiError);
    });

    it('envía el token como Bearer', async () => {
        const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({}));

        await api('/me', { token: 'abc123' });

        expect(fetchMock).toHaveBeenCalledWith(
            'https://example.test/me',
            expect.objectContaining({
                headers: expect.objectContaining({
                    Authorization: 'Bearer abc123',
                }),
            }),
        );
    });
});
