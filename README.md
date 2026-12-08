<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/images/ist-logo-white.png" />
    <img src="assets/images/ist-logo.png" alt="Instituto Superior Tecnológico Sucúa" width="140" />
  </picture>
</p>

# Base React Native + Expo · IST Sucúa

Proyecto base para la carrera de **Desarrollo de Software** del Instituto
Superior Tecnológico Sucúa. Todos los estudiantes clonan este repositorio y
trabajan con exactamente las mismas versiones de Node, pnpm, Expo, React Native
y TypeScript.

- **Expo SDK:** 58.1.1
- **React Native:** 0.88.1
- **React:** 19.3.0
- **Estilos:** Uniwind + Tailwind CSS 4
- **Tipografía:** Inter (Google Fonts)
- **Node:** 24.15.0
- **pnpm:** 12.18.0

## Video tutorial

Recorrido completo: instalar Git, clonar e independizar el proyecto, crear el
repositorio en GitHub, configurar Node y pnpm, y levantar la app en web y en
Expo Go. Incluye voz en off y subtítulos.

<!-- Video hospedado como adjunto del issue #1. No borrar ese issue: la URL del reproductor dejaría de funcionar. -->

https://github.com/user-attachments/assets/08d6210c-ecda-45e3-b421-16343933f0b1

## Documentación

| Documento                                         | Qué encontrarás                                        | Para              |
| ------------------------------------------------- | ------------------------------------------------------ | ----------------- |
| [Guía para estudiantes](docs/guia-estudiantes.md) | Instalación, ejecución, Expo Go y problemas comunes    | Estudiantes       |
| [Arquitectura](docs/arquitectura.md)              | Capas, ámbitos session/guest/common y features locales | Docente / agentes |
| [Estilos](docs/estilos.md)                        | Uniwind, tokens, tipografía, iconos y modo oscuro      | Todos             |
| [Estado](docs/estado.md)                          | `useState`, Zustand, sesión y persistencia             | Intermedio        |
| [SQLite](docs/sqlite.md)                          | Tablas, migraciones, seed y hooks                      | Intermedio        |
| [APIs](docs/api.md)                               | Cliente HTTP, TanStack Query, tokens y errores         | Intermedio        |
| [APK para estudiantes](docs/apk.md)               | Pasos simples para generar e instalar el APK           | Estudiantes       |
| [APK avanzado](docs/apk-avanzado.md)              | Perfiles, AAB, keystore, variables y build local       | Docente           |
| [Tests](docs/testing.md)                          | Jest, RNTL, ejemplos y mocking                         | Todos             |
| [Versiones](docs/versions.md)                     | Matriz de versiones y proceso de upgrade               | Docente           |
| [Perfil de VS Code](docs/vscode-perfil.md)        | Perfil, Cascadia Code y extensiones                    | Estudiantes       |

**Rutas rápidas**

- Primera vez → [Guía para estudiantes](docs/guia-estudiantes.md).
- Crear una pantalla o desagregar una página → [Arquitectura](docs/arquitectura.md) + skill `add-feature`.
- Tocar la base de datos → [SQLite](docs/sqlite.md) + skill `sqlite-migration`.
- Consumir una API o login remoto → [APIs](docs/api.md).
- Generar un APK para Android → [APK para estudiantes](docs/apk.md). Detalles
  técnicos en [APK avanzado](docs/apk-avanzado.md).
- Login o sesión → [Estado](docs/estado.md) + skill `auth-session`.
- Actualizar el SDK → [Versiones](docs/versions.md).

**Para agentes de IA:** `AGENTS.md` y las skills en `.opencode/skills`
(`project-architecture`, `add-feature`, `sqlite-migration`, `auth-session`).

## Requisitos

- Node.js 24 (ver `.nvmrc`)
- pnpm 12 (vía Corepack)
- Un navegador, y opcionalmente Expo Go en el celular
- Cuenta gratuita de Expo (solo para generar APK con EAS)
- Opcional: [perfil de VS Code del curso](https://vscode.dev/profile/github/8e256a1639f9993fb574151dab6a454d)

No hace falta Xcode, Android Studio ni JDK: la app se ejecuta en la web o en
Expo Go, y el APK se compila en la nube con EAS.

## Instalación

> **Estudiantes:** si es tu primera vez, primero sigue la
> [guía para estudiantes](docs/guia-estudiantes.md). Allí se explica cómo
> instalar Git, clonar el proyecto, eliminar el `.git` original y crear tu
> propio repositorio independiente. **No necesitas hacer fork.**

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

## APK para Android

El APK se genera en la nube con EAS Build; no hace falta Android Studio.

```bash
pnpm eas:login     # una vez
pnpm eas:init      # una vez por proyecto
pnpm build:apk     # APK de prueba/entrega
```

Guía completa, límites del plan gratuito y solución de problemas:
[`docs/apk.md`](docs/apk.md).

## Verificación

```bash
pnpm typecheck     # TypeScript
pnpm lint          # ESLint
pnpm format:check  # Prettier
pnpm test          # Jest + Testing Library
pnpm doctor        # expo-doctor
```

Los cinco comandos se ejecutan automáticamente en cada push y pull request
mediante GitHub Actions (`.github/workflows/ci.yml`). Si fallan, el cambio no
debería integrarse. También puedes ejecutar todo junto con `pnpm check`.

## Estructura

```
src/app/          rutas: (guest) público, (session) autenticado
src/api/          cliente HTTP, TanStack Query y endpoints remotos
src/db/           SQLite: migraciones, credenciales, usuarios y tareas
src/hooks/        hooks por ámbito: session, guest y common
src/ui/           primitivos visuales por ámbito
src/layout/       estructura de pantalla por ámbito
src/components/   componentes reutilizables por ámbito
src/features/     código local de una página (replica las rutas)
src/stores/       estado global de UI y sesión
src/lib/          utilidades puras (hash, formato)
src/global.css    Tailwind + Uniwind + tokens de la marca
assets/           imágenes, iconos y splash
docs/             documentación del proyecto
scripts/          guardia de pnpm
metro.config.js   Metro: SQLite en web + Uniwind
```

`ios/` y `android/` no existen en el repositorio: se generan con Continuous
Native Generation. No los crees ni los edites a mano.

## Organización del código

La primera división es el **ámbito de acceso**:

| Ámbito    | Significado                     |
| --------- | ------------------------------- |
| `session` | Solo se usa con sesión iniciada |
| `guest`   | Solo se usa sin sesión          |
| `common`  | Se comparte entre ambos         |

Después, la capa:

- SQL → `src/db`.
- HTTP → `src/api`.
- Hook → `src/hooks/<ámbito>/<dominio>`.
- Primitivo visual → `src/ui/<ámbito>`.
- Estructura de pantalla → `src/layout/<ámbito>`.
- Componente reutilizable en 2+ páginas → `src/components/<ámbito>/<dominio>`.
- Solo lo usa una página → `src/features/<ámbito>/<ruta>`.

`features` replica el árbol de `app`. Por ejemplo:

```
app/(session)/users/index.tsx   → features/session/users/index/
app/(guest)/login.tsx           → features/guest/login/
```

Si una pieza de `features` se usa en otra página, se mueve a `components`, `ui`,
`layout` o `hooks`. No se duplica.

Detalles: [`docs/arquitectura.md`](docs/arquitectura.md).

## Estilos

Toda la interfaz usa **Tailwind CSS 4** con **Uniwind**, directamente en el
prop `className`. No hay `StyleSheet.create` en el proyecto.

```tsx
<View className="rounded-2xl bg-white p-4 dark:bg-card-dark">
    <Text className="text-base text-ink dark:text-ink-dark">Hola</Text>
</View>
```

- Tokens de la institución en `src/global.css` (`@theme`).
- Tipografía **Inter** en `src/ui/common/text.tsx`; importa `Text` desde
  `@/ui/common/text`, no desde `react-native`.
- Clases condicionales con `cn` (`clsx` + `tailwind-merge`) desde
  `src/lib/utils.ts`.
- Modo claro/oscuro con `dark:`.
- Componentes de terceros con `withUniwind` (por ejemplo `SafeAreaView`).
- Iconos con `<Icon name="..." />` (Ionicons tipados).
- Imports y clases Tailwind se ordenan automáticamente con Prettier.

Convenciones completas: [`docs/estilos.md`](docs/estilos.md).

## Estado

- `useState` para estado local de una pantalla.
- **Zustand** para estado global de UI, en `src/stores` (ejemplo: la sesión).
  Siempre con selectores.
- **SQLite** para datos persistentes del dominio, en `src/db`.
- **TanStack Query** para datos remotos, consumidos desde `src/hooks`.

Guía completa: [`docs/estado.md`](docs/estado.md).

## Autenticación (demo local)

La app incluye login local con SQLite:

- `(guest)/login` y `(session)` están separadas con `Stack.Protected`.
- La sesión se guarda con Zustand + `expo-sqlite/kv-store`.
- La contraseña se guarda como SHA-256 con sal.
- La verificación de credenciales vive en `src/db/credentials.ts` y el hook de
  login en `src/hooks/guest/use-sign-in.ts`.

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
- `src/db/credentials.ts`: verificación local de credenciales.
- `src/db/users.ts`: consultas de usuarios.
- `src/db/tasks.ts`: consultas de tareas.
- `src/hooks/session/users` y `src/hooks/session/tasks`: carga, errores y
  mutaciones.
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
