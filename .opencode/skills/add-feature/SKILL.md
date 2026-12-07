---
name: add-feature
description: Scaffold a new domain, screen or CRUD end-to-end in this Expo base (route group, feature folder, SQLite db + hook, Uniwind UI, tab registration, docs, checks). Use when adding a page, feature, or CRUD.
---

# Agregar una feature

Antes de crear archivos, carga `project-architecture` y lee
`docs/arquitectura.md`. Rutas relativas a la raíz del repo.

## 1. Decide la ubicación

- ¿Necesita sesión? → `src/app/(auth)/`.
- ¿Es pública? → `src/app/(guest)/`.
- ¿Debe ser una tab? → agrega `Tabs.Screen` en
  `src/app/(auth)/_layout.tsx`.
- ¿Es un detalle? → stack anidado, como `(auth)/users/_layout.tsx` +
  `users/[id].tsx`.

No pongas componentes en `src/app`: todo `.tsx` ahí es una ruta.

## 2. Datos: `features/<dominio>/db`

Archivo: `src/features/<dominio>/db/<dominio>.ts`.

```ts
import type { SQLiteDatabase } from 'expo-sqlite';

export type Item = { id: number; title: string };

type ItemRow = { id: number; title: string };

export async function listItems(db: SQLiteDatabase): Promise<Item[]> {
    return db.getAllAsync<ItemRow>('SELECT id, title FROM items ORDER BY id DESC');
}

export async function createItem(db: SQLiteDatabase, title: string): Promise<void> {
    const trimmed = title.trim();
    if (!trimmed) throw new Error('El título no puede estar vacío.');
    await db.runAsync('INSERT INTO items (title) VALUES (?)', trimmed);
}
```

Reglas:

- Recibe `SQLiteDatabase`; no importes `useSQLiteContext` aquí.
- Parámetros `?`/`$nombre`; nunca concatenes SQL.
- Devuelve tipos de TypeScript, no filas crudas.
- Si necesitas una tabla, usa la skill `sqlite-migration`.

## 3. Hook: `features/<dominio>/hooks`

Archivo: `src/features/<dominio>/hooks/use-<dominio>.ts`.

```ts
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { listItems, type Item } from '../db/<dominio>';

export function useItems() {
    const db = useSQLiteContext();
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        listItems(db)
            .then((rows) => active && setItems(rows))
            .catch((cause) => active && setError(String(cause)))
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, [db]);

    return { items, loading, error };
}
```

- Maneja `loading`, `saving` y `error`.
- Las mutaciones devuelven `boolean` y refrescan la lista.
- No llames `setLoading(true)` sincrónicamente dentro del efecto
  (`react-hooks/set-state-in-effect`). Usa estado derivado por parámetro si
  depende de un id.
- La pantalla no importa `expo-sqlite`.

## 4. UI del dominio: `features/<dominio>/components`

- Usa `Card`, `Button`, `TextField`, `Avatar`, `EmptyState` de
  `@/components/ui`.
- Iconos con `@/components/common/icon`.
- `className` y tokens (`brand-green`, `brand-navy`, `surface`, `card`, `ink`).
- No uses `StyleSheet.create` ni hexadecimales.

## 5. Pantalla

```tsx
import { Screen, ScreenHeader } from '@/components/layout/screen';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { useItems } from '@/features/<dominio>/hooks/use-<dominio>';

export default function ItemsScreen() {
    const { items, loading, error } = useItems();

    return (
        <Screen>
            <ScreenHeader title="Items" subtitle="..." action={<ThemeToggle />} />
            {/* ScrollView / lista */}
        </Screen>
    );
}
```

- `Screen` y `ScreenHeader` ya respetan el tema.
- Acciones en el header a la derecha (`ThemeToggle` u otra).
- Para detalle, usa un header con botón atrás y `router.back()`.

## 6. Registrar la tab

En `src/app/(auth)/_layout.tsx`:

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

## 7. Verificación

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm doctor
```

Prueba en web:

1. Navegar a la pantalla.
2. Crear/editar/eliminar si aplica.
3. Modo claro y oscuro.
4. Si es protegida, probar sin sesión → debe redirigir a `/login`.

## No hagas

- No metas lógica en `src/app`.
- No dupliques carpetas `common`/`guest`/`auth` dentro de la feature.
- No agregues `NativeTabs` ni `expo-router/ui`.
- No instales `@expo/vector-icons`.
- No dejes la pantalla importando queries SQL.

## Referencias

- `docs/arquitectura.md`
- `docs/sqlite.md`
- `docs/estado.md`
- `docs/estilos.md`
