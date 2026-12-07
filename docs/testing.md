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
└── components/ui/__tests__/button-test.tsx
```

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

## Qué testear

- Lógica pura y helpers (`src/lib`).
- Componentes con props, estados y errores.
- Hooks con dependencias mockeadas (`expo-sqlite`, `kv-store`).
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

Los tests actuales cubren UI y helpers. Pruebas de integración con la base real
se pueden agregar más adelante con una base en memoria o E2E.

## CI

`.github/workflows/ci.yml` ejecuta `pnpm test` además de typecheck, lint, formato
y `expo-doctor`. Si un test falla, el PR no debería integrarse.

## Problemas frecuentes

- `Cannot find module '@/...'`: revisa `moduleNameMapper` en `package.json`.
- Error de transformación en `node_modules`: agrega el paquete a
  `transformIgnorePatterns`.
- Módulo nativo no disponible: mockéalo con `jest.mock`.
- Avisos de `act(...)`: usa `await render` o `waitFor` de RNTL.
