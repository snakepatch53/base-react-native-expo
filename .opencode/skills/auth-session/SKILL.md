---
name: auth-session
description: Work with local authentication, the Zustand session, hydration and Stack.Protected route guards in this Expo base. Use when adding protected/guest screens, login or logout flows, or fixing session redirects.
---

# Autenticación y sesión

Lee `docs/estado.md` y `docs/arquitectura.md` antes de cambiar el flujo.
Rutas desde la raíz del repo.

## Archivos clave

| Archivo                                  | Responsabilidad                               |
| ---------------------------------------- | --------------------------------------------- |
| `src/stores/session.ts`                  | Zustand + `persist` en `expo-sqlite/kv-store` |
| `src/hooks/use-session-hydrated.ts`      | Espera la rehidratación                       |
| `src/app/_layout.tsx`                    | `Stack.Protected` guest/auth                  |
| `src/app/(guest)/login.tsx`              | Pantalla de login                             |
| `src/features/auth/db/auth.ts`           | Verifica credenciales                         |
| `src/features/auth/hooks/use-sign-in.ts` | Login y errores                               |

## Reglas

1. La sesión guarda solo `{ id, name, email }`. Nunca el hash ni la contraseña.
2. La sesión se persiste con `kv-store`, no con `SecureStore` (web no lo
   soporta en esta base).
3. No renderices las rutas hasta que `useSessionHydrated()` sea `true`.
4. Guest/auth se separa con route groups y `Stack.Protected`; no con
   `if (!user) return <Redirect />` dentro de cada pantalla.
5. El login valida en SQLite (`authenticate`) y luego llama `signIn(user)`.
6. `signOut()` limpia el store; el guard redirige a `/login`.
7. Es autenticación **local de demo**. En producción se valida en un backend y
   el servidor controla el acceso.

## Guards actuales

En `src/app/_layout.tsx`:

```tsx
<Stack.Protected guard={!user} redirectTo="/users">
    <Stack.Screen name="(guest)" />
</Stack.Protected>

<Stack.Protected guard={!!user} redirectTo="/login">
    <Stack.Screen name="(auth)" />
</Stack.Protected>
```

- Sin sesión + ruta `(auth)` → `/login`.
- Con sesión + ruta `(guest)` → `/users`.

## Agregar una pantalla protegida

1. Crea `src/app/(auth)/mi-pantalla.tsx`.
2. Usa `Screen` y `ScreenHeader`.
3. No agregues guards: `(auth)` ya está protegido.
4. Si va en tabs, agrega `Tabs.Screen` en `src/app/(auth)/_layout.tsx`.

## Agregar una pantalla pública

1. Crea `src/app/(guest)/mi-pantalla.tsx`.
2. Si un usuario con sesión entra, el guard lo manda a `/users`.
3. No muestres datos de usuario sin comprobar la sesión.

## Cambiar la forma de la sesión

Actualiza en conjunto:

1. `SessionUser` en `src/stores/session.ts`.
2. `authenticate()` en `src/features/auth/db/auth.ts` (lo que devuelve).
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
- No metas lógica de auth en `(auth)` o `(guest)` layouts.
- No uses `expo-secure-store` para esta demo web.
- No confíes en el guard del cliente como seguridad real.
