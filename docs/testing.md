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

## Ejecutar un test específico

```bash
pnpm test -- src/ui/common/button.test.tsx
```

El `--` separa los argumentos de pnpm de los que recibe Jest. También funciona en
modo watch:

```bash
pnpm test:watch -- src/ui/common/button.test.tsx
```

Para ver todos los tests que Jest va a ejecutar:

```bash
pnpm exec jest --listTests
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

## Convención: el test vive al lado del archivo

No usamos carpetas `__tests__`. El test se coloca junto al archivo que prueba y
lleva el mismo nombre con `.test.ts` o `.test.tsx`:

```
button.tsx        → button.test.tsx
use-posts.ts      → use-posts.test.tsx
client.ts         → client.test.ts
format.ts         → format.test.ts
```

Ventajas:

- El test hereda automáticamente el ámbito (`session`, `guest`, `common`), la
  capa y el dominio.
- No hay un árbol paralelo de tests.
- Encontrar el test es inmediato: está al lado del archivo.
- Jest detecta `.test.ts(x)` por defecto; no hace falta configuración extra.

**En `app` no se ponen tests.** Todo `.tsx` ahí es una ruta de Expo Router. Se
prueban las piezas de `features`, `hooks`, `components`, `ui` o `lib`.

## Cómo encuentra Jest los tests

No configuramos `testMatch`: usamos los patrones por defecto de Jest.

```text
**/__tests__/**/*.?([mc])[jt]s?(x)
**/?(*.)+(spec|test).?([mc])[jt]s?(x)
```

En la práctica:

- `button.test.tsx` → se ejecuta.
- `client.test.ts` → se ejecuta.
- `button-test.tsx` fuera de `__tests__` → no se ejecuta.
- Cualquier archivo dentro de `__tests__` → se ejecuta (aunque no lo usamos).

Cada archivo que coincide es una suite independiente. No hay un archivo
`index.test.ts` que importe a los demás.

## Estructura

```
src/
├── api/
│   ├── client.ts
│   └── client.test.ts
├── lib/
│   ├── format.ts
│   ├── format.test.ts
│   ├── utils.ts
│   └── utils.test.ts
├── ui/common/
│   ├── button.tsx
│   └── button.test.tsx
├── hooks/session/posts/
│   ├── use-posts.ts
│   └── use-posts.test.tsx
└── features/session/my-tasks/
    ├── task-form.tsx
    └── task-form.test.tsx
```

## Ejemplo: función pura

`src/lib/format.test.ts`:

```ts
import { getInitials } from './format';

describe('getInitials', () => {
    it('usa las iniciales de las dos primeras palabras', () => {
        expect(getInitials('Ana Torres')).toBe('AT');
    });
});
```

## Ejemplo: componente

`src/ui/common/button.test.tsx`:

```tsx
import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from './button';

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

`src/hooks/session/posts/use-posts.test.tsx`:

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';

import { usePosts } from './use-posts';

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

`src/api/client.test.ts` cubre URL, headers, `ApiError` y red. Puedes reutilizar
este mock de respuesta:

```ts
function jsonResponse(body: unknown, status = 200) {
    return {
        ok: status >= 200 && status < 300,
        status,
        text: async () => JSON.stringify(body),
    } as Response;
}
```

## Tests de página

Las rutas de `app` son delgadas: la lógica y la UI local viven en `features`.
Por eso los tests de página se colocan dentro de la feature:

```
features/guest/login/login-form.test.tsx
features/session/users/index/user-card.test.tsx
features/session/my-tasks/task-form.test.tsx
features/session/api/posts/index/post-card.test.tsx
```

- Prueba el componente o hook local, no el archivo de ruta.
- Si necesitas probar navegación, usa `expo-router/testing-library` o renderiza
  la composición de la página.
- No hace falta E2E para esta base.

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

Los tests actuales cubren UI, helpers (`format` y `cn`), el cliente HTTP y un hook
de TanStack Query. Pruebas de integración con la base real se pueden agregar más
adelante con una base en memoria o E2E.

## Helpers compartidos

Primero deja los mocks y helpers dentro del test. Si dos o más tests necesitan lo
mismo, crea `src/test-utils/`:

```
src/test-utils/
├── query-client.tsx     # wrapper de QueryClient para renderHook
└── http.ts              # jsonResponse, fetch mock
```

No crees un árbol `tests/` paralelo ni carpetas `__tests__` para los helpers.

## CI

`.github/workflows/ci.yml` ejecuta `pnpm test` además de typecheck, lint, formato
y `expo-doctor`. Si un test falla, el PR no debería integrarse.

## Problemas frecuentes

- `Cannot find module '@/...'`: revisa `moduleNameMapper` en `package.json`.
- Error de transformación en `node_modules`: agrega el paquete a
  `transformIgnorePatterns`.
- Módulo nativo no disponible: mockéalo con `jest.mock`.
- Avisos de `act(...)`: usa `await render` o `waitFor` de RNTL.
- El test no aparece: debe terminar en `.test.ts` o `.test.tsx` y estar fuera de
  `app`.
