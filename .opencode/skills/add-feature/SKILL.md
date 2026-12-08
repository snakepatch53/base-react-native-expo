---
name: add-feature
description: Create a new page in this Expo base and decide what belongs in global layers (api, db, hooks, ui, layout, components) versus page-local features. Use when adding a screen, decomposing a page, or creating a new CRUD/API flow.
---

# Agregar una página o feature local

Antes de crear archivos, carga `project-architecture` y lee
`docs/arquitectura.md`. La regla es: **primero el ámbito de acceso, después el
dominio**; y **reutilizable en capas globales, local de página en `features`**.

## 1. Crea la ruta

- ¿Pública? → `src/app/(guest)/`.
- ¿Requiere sesión? → `src/app/(session)/`.
- ¿Debe ser una tab? → agrega `Tabs.Screen` en
  `src/app/(session)/_layout.tsx`.
- ¿Es un detalle? → stack anidado, como `(session)/users/_layout.tsx` +
  `users/[id].tsx`.

No pongas componentes, hooks ni lógica en `src/app`: todo `.tsx` ahí es una ruta.

## 2. Decide dónde va cada pieza

| Pieza                                 | Destino                              |
| ------------------------------------- | ------------------------------------ |
| Consulta SQL                          | `src/db/<dominio>.ts`                |
| Petición HTTP                         | `src/api/<dominio>.ts`               |
| Hook de dominio/datos                 | `src/hooks/<ámbito>/<dominio>/`      |
| Hook compartido                       | `src/hooks/common/`                  |
| Primitivo visual                      | `src/ui/<ámbito>/`                   |
| Estructura de pantalla                | `src/layout/<ámbito>/`               |
| Componente reutilizable en 2+ páginas | `src/components/<ámbito>/<dominio>/` |
| Solo lo usa esta página               | `src/features/<ámbito>/<ruta>/`      |

`<ámbito>` es `session`, `guest` o `common` (en `features` solo `session` y
`guest`).

## 3. Desagrega la página en `features`

Solo si la ruta crece o tiene partes claras. Replica la ruta:

| Ruta                                | Feature                             |
| ----------------------------------- | ----------------------------------- |
| `app/(session)/users/index.tsx`     | `features/session/users/index/`     |
| `app/(session)/users/[id].tsx`      | `features/session/users/[id]/`      |
| `app/(session)/my-tasks.tsx`        | `features/session/my-tasks/`        |
| `app/(session)/api/posts/index.tsx` | `features/session/api/posts/index/` |
| `app/(guest)/login.tsx`             | `features/guest/login/`             |

Dentro de la feature van archivos planos. No repitas `components/`, `hooks/` ni
`db/` por cada página.

```tsx
// app/(session)/my-tasks.tsx
import { Screen, ScreenHeader } from '@/layout/common/screen';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { TaskForm } from '@/features/session/my-tasks/task-form';
import { useTasks } from '@/hooks/session/tasks/use-tasks';
```

## 4. Promociona lo reutilizable

Si otra página necesita una pieza de `features`:

```
features/<ámbito>/<ruta>/<pieza>
        ↓
components / ui / layout / hooks
```

Se **mueve**, no se duplica. Actualiza los imports.

Ejemplo real:

- `TaskForm` solo lo usa `my-tasks` → `features/session/my-tasks/task-form.tsx`.
- `TaskItem` lo usan `my-tasks` y `users/[id]` →
  `components/session/tasks/task-item.tsx`.

## 5. UI

- Importa `Text` desde `@/ui/common/text`, no desde `react-native`. Ese wrapper
  aplica `font-sans` (Inter).
- Usa `Button`, `TextField`, `Card`, `Avatar` y `EmptyState` de `@/ui/common`.
- Iconos con `@/components/common/icon`.
- Usa `cn` de `@/lib/utils` para clases condicionales o un `className` externo.
- `className` y tokens (`brand-green`, `brand-navy`, `surface`, `card`, `ink`).
- No uses `StyleSheet.create` ni hexadecimales.

## 6. Datos

### SQLite

```ts
// src/db/items.ts
import type { SQLiteDatabase } from 'expo-sqlite';

export async function listItems(db: SQLiteDatabase): Promise<Item[]> {
    return db.getAllAsync<Item>('SELECT id, title FROM items ORDER BY id DESC');
}
```

- Recibe `SQLiteDatabase`; no importes `useSQLiteContext` aquí.
- Parámetros `?`/`$nombre`; nunca concatenes SQL.
- Devuelve tipos de TypeScript, no filas crudas.
- El hook va en `src/hooks/<ámbito>/<dominio>/`.
- Si necesitas una tabla, usa la skill `sqlite-migration`.

### API

- Cliente: `createApiClient` de `@/api/client`.
- Endpoints y tipos: `src/api/<dominio>.ts`.
- Hook: `src/hooks/<ámbito>/<dominio>/use-<dominio>.ts`.
- La pantalla **no** llama `fetch` directamente.
- Detalles en `docs/api.md`.

## 7. Registra la tab

En `src/app/(session)/_layout.tsx`:

```tsx
<Tabs.Screen
    name="items"
    options={{
        title: 'Items',
        tabBarIcon: ({ focused, color }) => (
            <Icon name={focused ? 'list' : 'list-outline'} size={22} color={color} />
        ),
    }}
/>
```

Verifica que el nombre coincida con el archivo/carpeta de la ruta.

## 8. Tests

- Test al lado del archivo, sin `__tests__`: `button.tsx` → `button.test.tsx`.
- Si la página tiene una pieza local, testéala dentro de la feature:
  `features/<ámbito>/<ruta>/<pieza>.test.tsx`.
- No pongas tests en `src/app`: todo `.tsx` ahí es una ruta.
- Si dos tests comparten helpers, muévelos a `src/test-utils/`.

## 9. Verificación

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm doctor
```

O todo junto con `pnpm check`.

Prueba en web:

1. Navegar a la pantalla.
2. Crear/editar/eliminar si aplica.
3. Modo claro y oscuro.
4. Si es protegida, probar sin sesión → debe redirigir a `/login`.

## No hagas

- No metas lógica en `src/app`.
- No crees `features/<dominio>` como si fuera un dominio; `features` replica
  páginas.
- No dupliques una pieza local en otra página: promuévela.
- No agregues `NativeTabs` ni `expo-router/ui`.
- No instales `@expo/vector-icons`.
- No dejes la pantalla importando `expo-sqlite` ni `fetch`.

## Referencias

- `docs/arquitectura.md`
- `docs/api.md`
- `docs/sqlite.md`
- `docs/estado.md`
- `docs/estilos.md`
- `docs/testing.md`
