---
name: auth-session
description: Work with local authentication, the Zustand session, hydration and Stack.Protected route guards in this Expo base. Use when adding protected/guest screens, login or logout flows, or fixing session redirects.
---

# Autenticación y sesión

Lee `docs/estado.md` y `docs/arquitectura.md` antes de cambiar el flujo.
Rutas desde la raíz del repo.

## Archivos clave

| Archivo                                    | Responsabilidad                               |
| ------------------------------------------ | --------------------------------------------- |
| `src/stores/session.ts`                    | Zustand + `persist` en `expo-sqlite/kv-store` |
| `src/hooks/common/use-session-hydrated.ts` | Espera la rehidratación                       |
| `src/app/_layout.tsx`                      | `Stack.Protected` guest/session               |
| `src/app/(guest)/login.tsx`                | Pantalla de login                             |
| `src/db/credentials.ts`                    | Verifica credenciales                         |
| `src/hooks/guest/use-sign-in.ts`           | Login y errores                               |

## Reglas

1. La sesión guarda solo `{ id, name, email }`. Nunca el hash ni la contraseña.
2. La sesión se persiste con `kv-store`, no con `SecureStore` (web no lo
   soporta en esta base).
3. No renderices las rutas hasta que `useSessionHydrated()` sea `true`.
4. `guest`/`session` se separa con route groups y `Stack.Protected`; no con
   `if (!user) return <Redirect />` dentro de cada pantalla.
5. El login valida en SQLite (`authenticate` en `db/credentials.ts`) y luego
   llama `signIn(user)`.
6. `signOut()` limpia el store; el guard redirige a `/login`.
7. Es autenticación **local de demo**. En producción se valida en un backend y
   el servidor controla el acceso.

`session` es el **ámbito autenticado**, no el dominio de login. La verificación
local vive en `db/credentials.ts`; el hook de login es de guest. La demo remota
de autenticación es independiente: `api/auth.ts`,
`hooks/session/api-session/use-api-auth.ts` y `stores/api-session.ts`.

## Guards actuales

En `src/app/_layout.tsx`:

```tsx
<Stack.Protected guard={!user} redirectTo="/users">
    <Stack.Screen name="(guest)" />
</Stack.Protected>

<Stack.Protected guard={!!user} redirectTo="/login">
    <Stack.Screen name="(session)" />
</Stack.Protected>
```

- Sin sesión + ruta `(session)` → `/login`.
- Con sesión + ruta `(guest)` → `/users`.

## Agregar una pantalla protegida

1. Crea `src/app/(session)/mi-pantalla.tsx`.
2. Usa `Screen` y `ScreenHeader`.
3. No agregues guards: `(session)` ya está protegido.
4. Si va en tabs, agrega `Tabs.Screen` en `src/app/(session)/_layout.tsx`.

## Agregar una pantalla pública

1. Crea `src/app/(guest)/mi-pantalla.tsx`.
2. Si un usuario con sesión entra, el guard lo manda a `/users`.
3. No muestres datos de usuario sin comprobar la sesión.

## Cambiar la forma de la sesión

Actualiza en conjunto:

1. `SessionUser` en `src/stores/session.ts`.
2. `authenticate()` en `src/db/credentials.ts` (lo que devuelve).
3. `useSignIn` (si cambia el flujo).
4. Las pantallas que usan `useSession`.

No guardes datos derivados ni filas completas de SQLite en la sesión.

## Roles (si se agregan)

- Añade `role` a `users` y a `SessionUser`.
- Usa guards anidados:

```tsx
<Stack.Protected guard={user?.role === 'admin'}>
    <Stack.Screen name="admin" />
</Stack.Protected>
```

- La UI puede ocultar opciones, pero el servidor debe validar permisos.

## Verificar

1. Credenciales incorrectas → mensaje de error.
2. Credenciales correctas → `/users`.
3. Recargar la app → la sesión se mantiene.
4. Entrar directo a `/users` sin sesión → `/login`.
5. Cerrar sesión → `/login` y la ruta protegida ya no responde.
6. Modo claro/oscuro y sin errores de consola.

Demo: `ana@istsucua.edu.ec` / `demo123` (también Luis y María).

## No hagas

- No dupliques la sesión en otro store.
- No metas lógica de auth en `(session)` o `(guest)` layouts.
- No uses `expo-secure-store` para esta demo web.
- No confíes en el guard del cliente como seguridad real.
