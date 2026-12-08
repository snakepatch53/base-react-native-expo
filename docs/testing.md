# Tests

Stack: **jest-expo 58**, **Jest 30** y
**@testing-library/react-native 14**. Los tests corren con el preset de Expo, que
mockea la parte nativa de Expo.

## Comandos

```bash
pnpm test          # una corrida
pnpm test:watch    # modo interactivo
pnpm check         # typecheck + lint + format + tests
```

## Configuración

En `package.json`:

- `jest.preset: "jest-expo"`.
- `transformIgnorePatterns` con la variante de pnpm (`.pnpm`).
- `moduleNameMapper` para `@/`.

En `tsconfig.json`: `"types": ["jest"]`.

En `pnpm-workspace.yaml`: `allowBuilds` para `@parcel/watcher`, que Jest usa en
modo watch. Sin esa aprobación, `pnpm install` falla con
`ERR_PNPM_IGNORED_BUILDS`.

## Estructura

Los tests viven junto al código, en `__tests__/`, con sufijo `-test.ts` o
`-test.tsx`:

```
src/
├── lib/__tests__/format-test.ts
├── ui/common/__tests__/button-test.tsx
├── api/__tests__/client-test.ts
└── hooks/session/posts/__tests__/use-posts-test.tsx
```

Sigue la misma regla que el código:

- Un test de una capa global va en `api`, `db`, `hooks`, `ui`, `layout` o
  `components`.
- Un test de una página va en `features/<ámbito>/<ruta>/__tests__/`.
- Un test de un helper puro va en `lib/__tests__/`.

## Ejemplo: función pura

```ts
import { getInitials } from '../format';

describe('getInitials', () => {
    it('usa las iniciales de las dos primeras palabras', () => {
        expect(getInitials('Ana Torres')).toBe('AT');
    });
});
```

## Ejemplo: componente

```tsx
import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '../button';

it('responde al press', async () => {
    const onPress = jest.fn();

    await render(<Button onPress={onPress}>Guardar</Button>);
    fireEvent.press(screen.getByRole('button', { name: 'Guardar' }));

    expect(onPress).toHaveBeenCalledTimes(1);
});
```

- `render` es asíncrono en RNTL 14; usa `await`.
- Consulta por rol, label o texto: `getByRole`, `getByLabelText`, `getByText`.
- `fireEvent.changeText` para inputs; `fireEvent.press` para botones.

## Ejemplo: hook con TanStack Query

`src/hooks/session/posts/__tests__/use-posts-test.tsx`:

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
});

const { result } = await renderHook(() => usePosts(), {
    wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
});

await waitFor(() => expect(result.current.isSuccess).toBe(true));
```

- Usa un `QueryClient` nuevo por test, con `retry: false`.
- Mockea `fetch` con `jest.spyOn(globalThis, 'fetch')`.
- Si el hook tiene `enabled: false`, comprueba `fetchStatus === 'idle'`.

## Ejemplo: cliente HTTP

`src/api/__tests__/client-test.ts` cubre URL, headers, `ApiError` y red.
Puedes reutilizar este mock de respuesta:

```ts
function jsonResponse(body: unknown, status = 200) {
    return {
        ok: status >= 200 && status < 300,
        status,
        text: async () => JSON.stringify(body),
    } as Response;
}
```

## Qué testear

- Lógica pura y helpers (`src/lib`).
- Componentes con props, estados y errores.
- Hooks con dependencias mockeadas (`expo-sqlite`, `kv-store`, `fetch`).
- Reglas de negocio (validaciones, filtros, cálculos).

No testees implementación interna ni hagas snapshots grandes: se rompen con
cualquier cambio de clases y no explican el fallo.

## Mockear SQLite

`jest-expo` no ejecuta SQLite real. Para un hook de datos, mockea el contexto:

```ts
const mockDb = { getAllAsync: jest.fn() };

jest.mock('expo-sqlite', () => ({
    useSQLiteContext: () => mockDb,
}));
```

Los tests actuales cubren UI, helpers, el cliente HTTP y un hook de TanStack
Query. Pruebas de integración con la base real se pueden agregar más adelante con
una base en memoria o E2E.

## CI

`.github/workflows/ci.yml` ejecuta `pnpm test` además de typecheck, lint, formato
y `expo-doctor`. Si un test falla, el PR no debería integrarse.

## Problemas frecuentes

- `Cannot find module '@/...'`: revisa `moduleNameMapper` en `package.json`.
- Error de transformación en `node_modules`: agrega el paquete a
  `transformIgnorePatterns`.
- Módulo nativo no disponible: mockéalo con `jest.mock`.
- Avisos de `act(...)`: usa `await render` o `waitFor` de RNTL.
