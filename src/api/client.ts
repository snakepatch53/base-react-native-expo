export class ApiError extends Error {
    readonly status: number;
    readonly body?: unknown;

    constructor(message: string, status: number, body?: unknown) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.body = body;
    }
}

export type ApiRequestInit = Omit<RequestInit, 'headers'> & {
    headers?: Record<string, string>;
    token?: string | null;
    timeoutMs?: number;
};

function joinUrl(baseUrl: string, path: string) {
    return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

function parseBody(text: string): unknown {
    if (!text) {
        return undefined;
    }

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

function messageFrom(body: unknown, status: number) {
    if (body && typeof body === 'object' && 'message' in body) {
        const message = (body as { message?: unknown }).message;
        if (typeof message === 'string' && message) {
            return message;
        }
    }

    return `Error ${status}`;
}

/**
 * Crea un cliente para una API REST.
 *
 * - Inyecta `Authorization: Bearer` si se pasa `token`.
 * - Lanza `ApiError` para status no 2xx, timeouts y fallos de red.
 */
export function createApiClient(baseUrl: string) {
    return async function apiFetch<T>(path: string, init: ApiRequestInit = {}): Promise<T> {
        const { timeoutMs = 10_000, token, headers, ...rest } = init;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const response = await fetch(joinUrl(baseUrl, path), {
                ...rest,
                signal: controller.signal,
                headers: {
                    Accept: 'application/json',
                    ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    ...headers,
                },
            });

            const text = await response.text();
            const body = parseBody(text);

            if (!response.ok) {
                throw new ApiError(messageFrom(body, response.status), response.status, body);
            }

            return body as T;
        } catch (cause) {
            if (cause instanceof ApiError) {
                throw cause;
            }

            if (cause instanceof Error && cause.name === 'AbortError') {
                throw new ApiError('La solicitud tardó demasiado.', 0);
            }

            throw new ApiError('No se pudo conectar con el servidor.', 0);
        } finally {
            clearTimeout(timer);
        }
    };
}
