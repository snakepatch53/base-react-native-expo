# Estado de la aplicación

No todo el estado va en el mismo lugar. Esta es la regla del proyecto:

| Necesitas guardar…                                         | Usa                                 |
| ---------------------------------------------------------- | ----------------------------------- |
| Algo que solo usa una pantalla                             | `useState`                          |
| Algo compartido entre pantallas (sesión, filtros, carrito) | **Zustand**                         |
| Datos del dominio que deben persistir (usuarios, tareas)   | **SQLite** (`src/features/*/db`)    |
| Datos que vienen de una API                                | TanStack Query (cuando se necesite) |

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

La rehidratación es asíncrona. `useSessionHydrated()` evita redirigir a login
antes de que Zustand termine de leer la sesión. El layout raíz espera ese hook
antes de montar las rutas protegidas.

## Datos del dominio: hooks, no stores

Los datos de SQLite **no se copian a Zustand**. Cada feature tiene su hook:

| Hook               | Devuelve                                                  |
| ------------------ | --------------------------------------------------------- |
| `useUsers()`       | lista de usuarios                                         |
| `useUser(id)`      | un usuario                                                |
| `useTasks(userId)` | tareas y acciones (`addTask`, `toggleTask`, `removeTask`) |
| `useSignIn()`      | login contra SQLite                                       |

## Separación por capas

| Archivo                    | Responsabilidad                        |
| -------------------------- | -------------------------------------- |
| `features/<dominio>/db`    | SQL                                    |
| `features/<dominio>/hooks` | estados de carga, errores y mutaciones |
| `stores`                   | estado global de UI                    |
| `app`                      | formularios y vista                    |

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
5. Un store por dominio (`session`, `carrito`, `filtros`), no un store gigante.

## Persistencia opcional

Zustand tiene `persist`. Para la sesión ya se usa `kv-store`; para otros estados
de UI que deban sobrevivir al reinicio, aplica el mismo patrón. Ojo con la
rehidratación asíncrona: mientras carga, el store tiene los valores por defecto.

## Alternativas

- **Context + useReducer**: cero dependencias, más código y re-renders amplios.
- **Jotai**: átomos; buena opción, pero menos intuitiva para empezar.
- **Redux Toolkit**: potente, pero demasiado para esta base.

Zustand es el punto medio: mínimo boilerplate y se enseña en una clase.
