# Base React Native + Expo · IST Sucúa

Proyecto base para la carrera de **Desarrollo de Software** del Instituto
Superior Tecnológico Sucúa. Todos los estudiantes clonan este repositorio y
trabajan con exactamente las mismas versiones de Node, pnpm, Expo, React Native
y TypeScript.

- **Expo SDK:** 58.1.1
- **React Native:** 0.88.1
- **React:** 19.3.0
- **Estilos:** Uniwind + Tailwind CSS 4
- **Node:** 24.15.0
- **pnpm:** 12.18.0

La matriz completa y las reglas de actualización están en
[`docs/versions.md`](docs/versions.md). La guía paso a paso para estudiantes
está en [`docs/guia-estudiantes.md`](docs/guia-estudiantes.md). La
arquitectura y las reglas de carpetas están en
[`docs/arquitectura.md`](docs/arquitectura.md). El perfil de VS Code y la
instalación de la fuente Cascadia Code están en
[`docs/vscode-perfil.md`](docs/vscode-perfil.md). Las convenciones de estilos
están en [`docs/estilos.md`](docs/estilos.md), el patrón de persistencia local
en [`docs/sqlite.md`](docs/sqlite.md) y las convenciones de estado en
[`docs/estado.md`](docs/estado.md).

## Requisitos

- Node.js 24 (ver `.nvmrc`)
- pnpm 12 (vía Corepack)
- Un navegador, y opcionalmente Expo Go en el celular
- Opcional: [perfil de VS Code del curso](https://vscode.dev/profile/github/8e256a1639f9993fb574151dab6a454d)

No hace falta Xcode, Android Studio ni JDK: la app se ejecuta en la web o en
Expo Go.

## Instalación

```bash
corepack enable
pnpm install --frozen-lockfile
```

`npm install` está bloqueado a propósito: generaría un árbol de dependencias
distinto al del resto de la clase.

## Ejecutar

```bash
pnpm web       # navegador, siempre funciona
pnpm start     # servidor + QR para Expo Go
pnpm tunnel    # QR accesible desde cualquier red
```

En web la app se muestra dentro de un marco de teléfono de 430×844 px con la
navegación abajo, para que el resultado coincida con Expo Go. En un teléfono
real ocupa toda la pantalla.

## Verificación

```bash
pnpm typecheck     # TypeScript
pnpm lint          # ESLint
pnpm format:check  # Prettier
pnpm doctor        # expo-doctor
```

Los cuatro comandos se ejecutan automáticamente en cada push y pull request
mediante GitHub Actions (`.github/workflows/ci.yml`). Si fallan, el cambio no
debería integrarse.

## Estructura

```
src/app/          rutas: (guest) para login, (auth) para el resto
src/features/     auth, users y tasks (components, hooks, db)
src/components/   ui, layout y common (Icon, ThemeToggle)
src/db/           SQLite: migraciones y datos de ejemplo
src/stores/       estado global de UI (sesión con Zustand)
src/hooks/        hooks compartidos
src/lib/          utilidades (hash de contraseña)
src/global.css    Tailwind + Uniwind + tokens de la marca
assets/           imágenes, iconos y splash
docs/             documentación del proyecto
scripts/          guardia de pnpm
metro.config.js   Metro: SQLite en web + Uniwind
```

`ios/` y `android/` no existen en el repositorio: se generan con Continuous
Native Generation. No los crees ni los edites a mano.

## Estilos

Toda la interfaz usa **Tailwind CSS 4** con **Uniwind**, directamente en el
prop `className`. No hay `StyleSheet.create` en el proyecto.

```tsx
<View className="rounded-2xl bg-white p-4 dark:bg-card-dark">
    <Text className="text-base text-ink dark:text-ink-dark">Hola</Text>
</View>
```

- Tokens de la institución en `src/global.css` (`@theme`).
- Modo claro/oscuro con `dark:`.
- Componentes de terceros con `withUniwind` (por ejemplo `SafeAreaView`).
- Iconos con `<Icon name="..." />` (Ionicons tipados).
- Imports y clases Tailwind se ordenan automáticamente con Prettier.

Convenciones completas: [`docs/estilos.md`](docs/estilos.md).

## Estado

- `useState` para estado local de una pantalla.
- **Zustand** para estado global de UI, en `src/stores` (ejemplo: la sesión).
  Siempre con selectores.
- **SQLite** para datos persistentes del dominio.

Guía completa: [`docs/estado.md`](docs/estado.md).

## Autenticación (demo local)

La app incluye login local con SQLite:

- `(guest)/login` y `(auth)` están separadas con `Stack.Protected`.
- La sesión se guarda con Zustand + `expo-sqlite/kv-store`.
- La contraseña se guarda como SHA-256 con sal.

Cuentas de prueba (contraseña `demo123`):

| Correo                  |
| ----------------------- |
| `ana@istsucua.edu.ec`   |
| `luis@istsucua.edu.ec`  |
| `maria@istsucua.edu.ec` |

> Es una autenticación **didáctica**. En producción se valida en un backend y
> las rutas protegidas también se controlan en el servidor.

## Persistencia local

La app maneja **usuarios** y **tareas** con `expo-sqlite`:

- `src/db/migrations.ts`: esquema, migraciones y seed.
- `src/features/users/db`: consultas de usuarios.
- `src/features/tasks/db`: consultas de tareas.
- `src/features/*/hooks`: carga, errores y mutaciones.
- `metro.config.js`: configuración necesaria para que SQLite funcione en web
  (wasm y `SharedArrayBuffer`).

Guía completa: [`docs/sqlite.md`](docs/sqlite.md).

## Reglas

1. Solo `pnpm`. No se aceptan `package-lock.json` ni `yarn.lock`.
2. No actualizar dependencias sin un PR que actualice también el lockfile y
   `docs/versions.md`.
3. Solo librerías compatibles con Expo Go. Si necesitas una librería nativa,
   habla con el docente antes de instalarla.
4. No subir `.env`: usa `.env.example` como plantilla.
5. Estilos con Tailwind (`className`). No agregues `StyleSheet.create` ni
   colores hexadecimales fuera de `src/global.css`.

## Nota sobre Expo Go

Expo Go solo abre proyectos del último SDK publicado y se actualiza solo. Hoy
SDK 58 es el último, así que coincide. Cuando salga un SDK nuevo, el proyecto
dejará de abrir en Expo Go hasta que se actualice; la web seguirá funcionando.
