# Estado de la aplicación

No todo el estado va en el mismo lugar. Esta es la regla del proyecto:

| Necesitas guardar…                                         | Usa                              |
| ---------------------------------------------------------- | -------------------------------- |
| Algo que solo usa una pantalla                             | `useState`                       |
| Algo compartido entre pantallas (sesión, filtros, carrito) | **Zustand** (`src/stores`)       |
| Datos del dominio que deben persistir (usuarios, tareas)   | **SQLite** (`src/db`)            |
| Datos que vienen de una API                                | **TanStack Query** (`src/hooks`) |
| Estado de UI local de una página                           | `useState` o hook en `features`  |

Zustand **no reemplaza a SQLite**. SQLite es la fuente de verdad de usuarios y
tareas; Zustand guarda decisiones de la interfaz, como la sesión activa.

## Sesión con Zustand

`src/stores/session.ts` guarda el usuario público de la sesión y la persiste en
`expo-sqlite/kv-store`:

```ts
import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const useSession = create<SessionState>()(
    persist(
        (set) => ({
            user: null,
            signIn: (user) => set({ user }),
            signOut: () => set({ user: null }),
        }),
        {
            name: 'session',
            storage: createJSONStorage(() => Storage),
            partialize: (state) => ({ user: state.user }),
        },
    ),
);
```

Uso en una pantalla:

```tsx
const user = useSession((state) => state.user);
const signOut = useSession((state) => state.signOut);
```

La rehidratación es asíncrona. `useSessionHydrated()` vive en
`src/hooks/common/use-session-hydrated.ts` y evita redirigir a login antes de que
Zustand termine de leer la sesión. El layout raíz espera ese hook antes de
montar las rutas protegidas.

## Datos locales: hooks, no stores

Los datos de SQLite **no se copian a Zustand**. Los hooks viven en la capa
`hooks`, dentro del ámbito que corresponda:

| Hook               | Archivo                            | Devuelve                                                  |
| ------------------ | ---------------------------------- | --------------------------------------------------------- |
| `useUsers()`       | `hooks/session/users/use-users.ts` | lista de usuarios                                         |
| `useUser(id)`      | `hooks/session/users/use-user.ts`  | un usuario                                                |
| `useTasks(userId)` | `hooks/session/tasks/use-tasks.ts` | tareas y acciones (`addTask`, `toggleTask`, `removeTask`) |
| `useSignIn()`      | `hooks/guest/use-sign-in.ts`       | login contra SQLite                                       |

- `hooks/session/` → solo se usa con sesión.
- `hooks/guest/` → solo se usa sin sesión.
- `hooks/common/` → se comparte entre ambos.

## Datos remotos: TanStack Query

Los datos que vienen de una API **no se copian a Zustand ni a SQLite**. Se
consultan con TanStack Query, que maneja caché, loading, error y reintentos.

| Hook              | Archivo                                     | Devuelve                                      |
| ----------------- | ------------------------------------------- | --------------------------------------------- |
| `usePosts()`      | `hooks/session/posts/use-posts.ts`          | lista remota con `data`, `isLoading`, `error` |
| `usePost(id)`     | `hooks/session/posts/use-posts.ts`          | detalle remoto                                |
| `useApiLogin()`   | `hooks/session/api-session/use-api-auth.ts` | mutación de login contra una API              |
| `useApiMe(token)` | `hooks/session/api-session/use-api-auth.ts` | usuario autenticado de la API                 |

El `QueryClientProvider` está en el layout raíz. La sesión remota de la demo
vive en `src/stores/api-session.ts` y **no** se mezcla con `useSession`, que es
la sesión local de la app.

Detalles en [`docs/api.md`](api.md).

## Estado local de una página

Si una página necesita estado que no comparte con nadie, no lo lleves a Zustand.
Usa `useState` dentro de la ruta o, si la página ya está desagregada, un hook
local en su feature:

```
features/session/<ruta>/use-<algo>.ts
features/guest/<ruta>/use-<algo>.ts
```

Ese hook es de la página, no del dominio. Si otra página lo necesita, se
promueve a `hooks/<ámbito>/<dominio>`.

## Separación por capas

| Archivo / carpeta          | Responsabilidad                          |
| -------------------------- | ---------------------------------------- |
| `db`                       | SQL, migraciones y seed                  |
| `api`                      | Cliente HTTP y endpoints remotos         |
| `hooks/session             | guest                                    | common` | Carga, errores, mutaciones y datos |
| `stores`                   | Estado global de UI y sesión             |
| `features/<ámbito>/<ruta>` | Composición y estado local de una página |
| `app`                      | Rutas, formularios y vista               |

## Reglas

1. **Siempre usa selectores.** No suscribas al store completo:
    ```tsx
    // Bien
    const user = useSession((state) => state.user);

    // Mal: re-renderiza ante cualquier cambio del store
    const session = useSession();
    ```
2. **Las acciones viven en el store o en el hook del dominio**, no en la
   pantalla.
3. **No guardes datos derivados** (listas filtradas, totales). Calcúlalos en el
   render o con `useMemo`.
4. **No dupliques filas de SQLite en Zustand.** Si el dato debe persistir, vive
   en la base.
5. **No dupliques datos remotos en SQLite ni en Zustand.** TanStack Query es la
   caché.
6. Un store por dominio (`session`, `carrito`, `filtros`), no un store gigante.

## Persistencia opcional

Zustand tiene `persist`. Para la sesión ya se usa `kv-store`; para otros estados
de UI que deban sobrevivir al reinicio, aplica el mismo patrón. Ojo con la
rehidratación asíncrona: mientras carga, el store tiene los valores por defecto.

## Alternativas

- **Context + useReducer**: cero dependencias, más código y re-renders amplios.
- **Jotai**: átomos; buena opción, pero menos intuitiva para empezar.
- **Redux Toolkit**: potente, pero demasiado para esta base.

Zustand es el punto medio: mínimo boilerplate y se enseña en una clase.
