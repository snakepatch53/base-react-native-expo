# Crear tu APK

No necesitas Android Studio. EAS compila el APK en la nube y te da un enlace
para descargarlo e instalarlo.

## Antes de empezar

Necesitas:

- una cuenta gratuita en <https://expo.dev/signup>;
- Node.js 24 y pnpm 12 (los del repo);
- conexión a internet;
- un dispositivo Android para instalar el APK.

Comprueba que todo esté listo:

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm eas --version
```

El último comando debe mostrar `eas-cli/28.2.0`.

## 1. Inicia sesión (solo la primera vez)

```bash
pnpm eas:login
```

Se abre el navegador. Inicia sesión con tu cuenta de Expo y vuelve a la
terminal.

## 2. Vincula tu proyecto (solo la primera vez)

```bash
pnpm eas:init
```

- Elige tu cuenta si te pregunta.
- Acepta crear el proyecto.
- Esto agrega `extra.eas.projectId` en `app.json`. Es normal.

Si ya vinculaste el proyecto antes, **no repitas este paso**.

## 3. Genera el APK

```bash
pnpm build:apk
```

- Si pregunta por el keystore, elige **Generate new keystore**.
- Espera entre 15 y 25 minutos.
- Al final aparece una URL y un QR.

Puedes cerrar la terminal: el build sigue en la nube. Guarda la URL que aparece
para volver a la página del build.

## 4. Instala el APK

- Descarga el APK desde la URL o escanea el QR.
- Android puede pedir permiso para instalar apps de origen desconocido.
  Concédelo para el navegador o el explorador de archivos.
- Abre la app.

## Volver a generar el APK

Si ya vinculaste el proyecto, solo ejecuta:

```bash
pnpm build:apk
```

No repitas `eas:init`.

Si clonaste el repositorio de nuevo o `app.json` no tiene
`extra.eas.projectId`, vincula el proyecto existente:

```bash
pnpm eas:init --id <tu-project-id>
```

Puedes encontrar el ID en Expo → tu proyecto → Settings, o en el `app.json` de
tu repositorio anterior. Si ya está vinculado, `pnpm eas project:info` también
muestra la información.

### ¿Cuándo uso cada comando?

| Situación                    | Comando                                               |
| ---------------------------- | ----------------------------------------------------- |
| Primera vez                  | `pnpm eas:login` + `pnpm eas:init` + `pnpm build:apk` |
| Ya está vinculado            | `pnpm build:apk`                                      |
| La sesión expiró             | `pnpm eas:login` + `pnpm build:apk`                   |
| El repo no tiene `projectId` | `pnpm eas:init --id <id>` + `pnpm build:apk`          |

Cada build incrementa automáticamente el `versionCode`. La versión visible
(`1.0.0`) se cambia en `app.json` cuando corresponda.

## Importante

- El plan gratuito incluye **15 builds de Android al mes**.
- Desarrolla y prueba con **Expo Go** o `pnpm web`.
- Genera un APK solo para la entrega o una prueba final.
- No compiles por cada cambio pequeño: consume builds y puede haber cola.
- Un build de este proyecto tarda aproximadamente **20 minutos** en Gradle.

## Si algo falla

| Problema                     | Solución                                               |
| ---------------------------- | ------------------------------------------------------ |
| `Not logged in`              | Ejecuta `pnpm eas:login`                               |
| `EAS project not configured` | Ejecuta `pnpm eas:init`                                |
| El build tarda mucho         | Es la cola del plan gratuito; espera                   |
| El APK no instala            | Permite instalar apps de origen desconocido            |
| `Failed to install pnpm`     | Actualiza `eas.json`; no debe tener `corepack`         |
| El APK reemplaza otra app    | Es el mismo `android.package`; revisa la guía avanzada |

## ¿Necesitas más?

Para AAB, variables de entorno, keystore, perfiles o builds locales:

[`docs/apk-avanzado.md`](apk-avanzado.md)
