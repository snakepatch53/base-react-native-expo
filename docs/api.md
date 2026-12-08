# Consumo de APIs

La base incluye una capa lista para consumir APIs REST con **TanStack Query 5**
y un cliente `fetch` propio. Sirve para las prácticas donde los datos ya no
viven en SQLite sino en un servidor.

La demo está en la tab **API** y usa dos servicios públicos:

| Demo     | API                                                     | Endpoint                            |
| -------- | ------------------------------------------------------- | ----------------------------------- |
| Posts    | [JSONPlaceholder](https://jsonplaceholder.typicode.com) | `GET /posts` y `GET /posts/:id`     |
| Auth API | [DummyJSON](https://dummyjson.com)                      | `POST /auth/login` y `GET /auth/me` |

Los datos de la tab API son de demostración. La app sigue funcionando sin
internet porque el login, los usuarios y las tareas son locales (SQLite).

## Variables de entorno

Copia `.env.example` a `.env`:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_POSTS_API_URL=https://jsonplaceholder.typicode.com
EXPO_PUBLIC_AUTH_API_URL=https://dummyjson.com
EXPO_PUBLIC_APP_ENV=development
```

- Solo las variables con prefijo `EXPO_PUBLIC_` llegan al bundle.
- **Nunca pongas secretos** ahí: cualquiera puede leerlas en la app instalada.
- Los valores se leen al arrancar; reinicia el servidor después de cambiarlos.
- Si una URL falta, los clientes usan la URL pública de demostración.

## Cliente HTTP

Archivo: `src/api/client.ts`.

```ts
import { createApiClient } from '@/api/client';

export const postsApi = createApiClient(process.env.EXPO_PUBLIC_POSTS_API_URL!);

const posts = await postsApi<Post[]>('/posts');
```

`createApiClient(baseUrl)` devuelve `apiFetch(path, init)` y:

- une la base y la ruta sin duplicar `/`;
- agrega `Accept: application/json`;
- agrega `Content-Type: application/json` si hay `body`;
- agrega `Authorization: Bearer <token>` si pasas `token`;
- convierte la respuesta a JSON (o texto si no es JSON);
- lanza `ApiError` con `status` y `body` para respuestas no 2xx;
- corta la petición a los 10 s (`timeoutMs`) y lanza `ApiError` con `status: 0`.

```ts
import { ApiError } from '@/api/client';

try {
    await postsApi('/posts/999');
} catch (error) {
    if (error instanceof ApiError && error.status === 404) {
        // mostrar "no existe"
    }
}
```

## QueryClient

Archivo: `src/api/query-client.ts`. El provider está en el layout raíz, así
que cualquier pantalla puede usar `useQuery`/`useMutation`.

Defaults:

| Opción                 | Valor   | Por qué                             |
| ---------------------- | ------- | ----------------------------------- |
| `retry`                | `2`     | reintenta fallos de red             |
| `staleTime`            | `30 s`  | evita pedir lo mismo al navegar     |
| `refetchOnWindowFocus` | `false` | en móvil no aplica y en web distrae |

## Patrón de datos remotos

Los datos remotos se reparten en tres capas:

```
src/api/posts.ts                              # tipos, endpoints y query keys
src/hooks/session/posts/use-posts.ts           # useQuery / useMutation
src/features/session/api/posts/index/          # UI local de la página
└── post-card.tsx
```

`api/posts.ts`:

```ts
export const postKeys = {
    all: ['posts'] as const,
    detail: (id: number) => ['posts', id] as const,
};

export function fetchPosts() {
    return postsApi<Post[]>('/posts?_limit=20');
}
```

`hooks/session/posts/use-posts.ts`:

```ts
export function usePosts() {
    return useQuery({ queryKey: postKeys.all, queryFn: fetchPosts });
}
```

Reglas:

- La pantalla **no** llama `fetch` directamente: usa el hook.
- Las query keys se centralizan en `api/<dominio>.ts`.
- Los tipos de la respuesta viven junto a los endpoints.
- Los hooks van en `hooks/<ámbito>/<dominio>`; si solo los usa una página,
  pueden quedarse en `features/<ámbito>/<ruta>`.
- Para datos locales sigue usando SQLite; no mezcles ambas fuentes en un hook.

## Mutaciones

Para crear o editar en una API real:

```ts
export function useCreatePost() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (input: { title: string; body: string }) =>
            postsApi<Post>('/posts', {
                method: 'POST',
                body: JSON.stringify(input),
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: postKeys.all });
        },
    });
}
```

En la pantalla:

```tsx
const createPost = useCreatePost();

createPost.mutate({ title, body }, { onSuccess: () => router.back() });
```

Estados útiles: `isPending`, `isError`, `error`, `variables`. Deshabilita el
botón con `disabled={createPost.isPending}`.

JSONPlaceholder **no persiste** los cambios: una mutación ahí es solo
demostrativa. La UI de la base no la usa; queda como patrón documentado.

## Autenticación remota (demo)

La tab **API → Auth API** muestra un login contra DummyJSON:

- Credenciales: `emilys` / `emilyspass`.
- `POST /auth/login` devuelve `accessToken`, `refreshToken` y el usuario.
- `GET /auth/me` se llama con `Authorization: Bearer` para probar el token.
- Si `/auth/me` responde 401, se limpia la sesión de la API.

Archivos:

| Archivo                                     | Responsabilidad                |
| ------------------------------------------- | ------------------------------ |
| `api/auth.ts`                               | `loginWithApi`, `fetchMe`      |
| `hooks/session/api-session/use-api-auth.ts` | `useApiLogin`, `useApiMe`      |
| `stores/api-session.ts`                     | tokens y usuario, persistidos  |
| `app/(session)/api/auth.tsx`                | formulario y estado de la demo |

**Es una demo separada.** No reemplaza el login local de la app: ese sigue
validando contra SQLite y permite usar la base sin internet.

### Tokens y seguridad

El token se guarda en `expo-sqlite/kv-store` porque también funciona en web.
En producción:

- guarda tokens en `expo-secure-store` en móvil;
- prefiere cookies `HttpOnly` + `Secure` en web;
- implementa refresh tokens y expiración;
- valida permisos en el servidor, nunca solo en el cliente.

## Errores y estados de UI

Toda pantalla remota debe cubrir:

1. **Cargando** → `ActivityIndicator` o skeleton.
2. **Error** → mensaje de `error.message` y botón **Reintentar** (`refetch`).
3. **Vacío** → `EmptyState` cuando la lista llega vacía.
4. **Datos** → lista o detalle.

`ApiError.status === 0` significa timeout o falta de red, no un error del
servidor. Puedes mostrar un mensaje distinto.

## ¿API o SQLite?

| Necesitas…                                      | Usa           |
| ----------------------------------------------- | ------------- |
| Datos que viven en el dispositivo               | SQLite        |
| Funcionar sin internet                          | SQLite        |
| Datos compartidos entre usuarios o dispositivos | API           |
| Autenticación real                              | API + backend |
| Catálogo que cambia desde un panel              | API           |

No guardes la misma información en ambos sin una regla clara de sincronización.

## Cambiar a una API real

1. Ajusta `EXPO_PUBLIC_*_API_URL` en `.env`.
2. Cambia los endpoints y tipos en `api/<dominio>.ts`.
3. Agrega el token en las peticiones privadas (`{ token }`).
4. Revisa CORS si consumes desde web.
5. Actualiza el hook en `hooks/<ámbito>/<dominio>` y los tests.

## Tests

El cliente se prueba mockeando `fetch`:

```ts
jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ id: 1 }),
} as Response);
```

Casos cubiertos en `src/api/__tests__/client-test.ts`:

- URL y headers correctos;
- error HTTP con `ApiError` y mensaje del body;
- fallo de red;
- header `Authorization`.

Para un hook, envuelve el componente en `QueryClientProvider` con un
`QueryClient` de prueba (`retry: false`) y mockea `fetch` o el módulo `api`.

## Problemas frecuentes

| Síntoma                             | Causa probable                                        |
| ----------------------------------- | ----------------------------------------------------- |
| La URL sigue siendo la de demo      | Falta `.env` o no reiniciaste el servidor             |
| `Network request failed` en Android | HTTP sin TLS o falta permiso de internet              |
| CORS en web                         | La API no permite el origen; usa una con CORS o proxy |
| `ApiError` con `status: 0`          | Timeout o sin conexión                                |
| Los datos no se refrescan           | Query key distinta o falta `invalidateQueries`        |
| `useQuery` fuera del provider       | Falta `QueryClientProvider` en el layout              |
