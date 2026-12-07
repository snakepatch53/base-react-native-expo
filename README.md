# Base React Native + Expo

Proyecto base para el curso. Todos los estudiantes clonan este repositorio y
trabajan con exactamente las mismas versiones de Node, pnpm, Expo, React Native
y TypeScript.

- **Expo SDK:** 58.1.1
- **React Native:** 0.88.1
- **React:** 19.3.0
- **Node:** 24.15.0
- **pnpm:** 12.18.0

La matriz completa y las reglas de actualización están en
[`docs/versions.md`](docs/versions.md). La guía paso a paso para estudiantes
está en [`docs/guia-estudiantes.md`](docs/guia-estudiantes.md). El perfil de
VS Code y la instalación de la fuente Cascadia Code están en
[`docs/vscode-perfil.md`](docs/vscode-perfil.md). El patrón de persistencia
local está en [`docs/sqlite.md`](docs/sqlite.md).

## Requisitos

- Node.js 24 (ver `.nvmrc`)
- pnpm 12 (vía Corepack)
- Un navegador, y opcionalmente Expo Go en el celular
- Opcional: [perfil de VS Code del curso](https://vscode.dev/profile/github/4ac26b0fbbab6728144b30ae998205d5)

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
src/app/          rutas de Expo Router (cada archivo es una pantalla)
src/components/   componentes reutilizables
src/db/           base de datos SQLite: migraciones y consultas
src/hooks/        hooks compartidos
src/constants/    tema y constantes
assets/           imágenes, iconos y splash
docs/             documentación del proyecto
scripts/          guardia de pnpm
```

`ios/` y `android/` no existen en el repositorio: se generan con Continuous
Native Generation. No los crees ni los edites a mano.

## Persistencia local

La app incluye un ejemplo funcional de CRUD con `expo-sqlite` en la pestaña
**Notas**:

- `src/db/migrations.ts`: esquema y migraciones con `PRAGMA user_version`.
- `src/db/notes.ts`: consultas tipadas (`listNotes`, `createNote`, `updateNote`,
  `toggleNote`, `deleteNote`).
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

## Nota sobre Expo Go

Expo Go solo abre proyectos del último SDK publicado y se actualiza solo. Hoy
SDK 58 es el último, así que coincide. Cuando salga un SDK nuevo, el proyecto
dejará de abrir en Expo Go hasta que se actualice; la web seguirá funcionando.
