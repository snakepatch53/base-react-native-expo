# Versiones del proyecto

Este archivo es la **fuente de verdad** de la toolchain. Si algo no coincide con
la tabla, no es un problema de la app: es un problema de entorno.

Última actualización: **2026-12-07**

## Toolchain

| Herramienta | Versión            | Dónde se fija                          |
| ----------- | ------------------ | -------------------------------------- |
| Node.js     | `24.15.0` (LTS 24) | `.nvmrc` y `engines` en `package.json` |
| pnpm        | `12.18.0`          | `packageManager` en `package.json`     |
| TypeScript  | `6.0.3`            | `package.json`                         |
| ESLint      | `9.39.5`           | `package.json`                         |
| Prettier    | `3.10.2`           | `package.json`                         |
| Jest        | `30.5.2`           | `package.json`                         |
| jest-expo   | `58.0.16`          | `package.json`                         |
| RNTL        | `14.1.1`           | `package.json`                         |
| EAS CLI     | `28.2.0`           | scripts de `package.json` (`pnpm dlx`) |

## SDK de la aplicación

| Paquete          | Versión                                |
| ---------------- | -------------------------------------- |
| Expo SDK         | `58.1.1`                               |
| React Native     | `0.88.1`                               |
| React            | `19.3.0`                               |
| Expo Router      | `58.0.34`                              |
| expo-sqlite      | `58.0.18`                              |
| expo-clipboard   | `58.0.4`                               |
| expo-crypto      | `58.0.9`                               |
| Uniwind          | `1.14.0`                               |
| Tailwind CSS     | `4.3.5`                                |
| Ionicons         | `@react-native-vector-icons` `14.0.0`  |
| Zustand          | `5.1.0`                                |
| TanStack Query   | `5.108.6`                              |
| Inter (fuente)   | `@expo-google-fonts/inter` `0.4.2`     |
| clsx             | `2.1.1`                                |
| tailwind-merge   | `3.7.3`                                |
| New Architecture | activada (obligatoria en SDK 58)       |
| React Compiler   | activado (`experiments.reactCompiler`) |

Fuente oficial de la matriz SDK ↔ RN ↔ Node:
<https://docs.expo.dev/versions/latest/>

## Herramientas nativas

Los estudiantes **no compilan de forma nativa**: usan la web y Expo Go.

| Herramienta                | Requisito                               |
| -------------------------- | --------------------------------------- |
| Xcode / macOS              | No hace falta                           |
| Android Studio / SDK / JDK | No hace falta                           |
| Navegador                  | Chrome, Edge o Firefox actualizado      |
| Expo Go                    | La versión actual de la tienda (SDK 58) |

Si en el futuro se necesitan librerías con código nativo fuera de Expo Go, habrá
que crear un **development build** con EAS y documentar aquí JDK, Android SDK y
la versión del dev client.

## Compatibilidad con Expo Go

Expo Go solo abre proyectos del **último SDK publicado** y se actualiza solo
desde la tienda. Hoy (2026-12-07) SDK 58 es el último, así que todo coincide.

Consecuencia para el curso:

- Cuando salga el SDK 59, Expo Go dejará de abrir este proyecto.
- En iOS no se puede instalar una versión anterior de Expo Go.
- La web sigue funcionando siempre: es el camino de respaldo obligatorio.

Antes de empezar un semestre, revisa si hay un SDK nuevo y planifica la
actualización (ver "Actualizaciones" abajo).

## Actualizaciones

Regla: **una actualización = una rama + un PR + un tag**.

1. Crear rama `chore/update-sdk-XX`.
2. Actualizar solo con la herramienta de Expo:
    ```bash
    pnpm expo install expo@latest
    pnpm expo install --fix
    ```
3. Revisar que `package.json` y `pnpm-lock.yaml` cambien juntos.
4. Ejecutar `pnpm typecheck && pnpm lint && pnpm doctor`.
5. Actualizar esta tabla y la fecha.
6. Mergear y etiquetar (`v1.1.0`).

Los estudiantes actualizan con:

```bash
git pull
pnpm install --frozen-lockfile
```

Nunca ejecutes `expo install --fix` en tu copia local: rompe la igualdad de
versiones con el resto de la clase.
