# Guía avanzada: APK y EAS Build

Esta guía complementa [`docs/apk.md`](apk.md). Está pensada para el docente o
para estudiantes que necesiten entender los perfiles, la firma, las variables de
entorno o generar un AAB para Google Play.

## Perfiles

`eas.json` tiene dos perfiles:

| Perfil       | Artefacto | Distribución | Uso                                 |
| ------------ | --------- | ------------ | ----------------------------------- |
| `preview`    | `.apk`    | `internal`   | Instalación directa en dispositivos |
| `production` | `.aab`    | `store`      | Google Play Store                   |

Comandos:

```bash
pnpm build:apk    # APK para probar o entregar
pnpm build:aab    # AAB para Play Store
```

El APK de `preview` genera un enlace compartible y no pasa por la tienda.

## Qué hace EAS durante el build

1. Sube el proyecto.
2. Ejecuta `expo prebuild` para generar el proyecto Android.
3. Instala las dependencias con las versiones de `eas.json`.
4. Firma con el keystore administrado por EAS.
5. Ejecuta Gradle.
6. Sube el artefacto y devuelve una URL.

El proyecto no genera `android/` en el repositorio: sigue usando Continuous
Native Generation.

## Versiones de Node y pnpm

La imagen Android de EAS para SDK 58 trae Node 22 y pnpm 11 por defecto, pero
este repo exige Node 24 y pnpm 12. Por eso `eas.json` fija:

```json
"base": {
    "node": "24.15.0",
    "pnpm": "12.18.0"
}
```

No agregues `"corepack": true` junto con `"pnpm"`. En la prueba real, EAS creó el
shim de pnpm con corepack y luego `npm -g install pnpm` falló con `EEXIST`. Sin
`corepack`, EAS instala pnpm correctamente.

## EAS CLI sin dependencia local

`eas-cli` **no** se instala en `node_modules`. Los scripts lo ejecutan con una
versión fija:

```json
"eas": "pnpm dlx eas-cli@28.2.0",
"build:apk": "pnpm dlx eas-cli@28.2.0 build -p android --profile preview"
```

Esto es importante porque `expo-doctor` marca dos problemas si EAS CLI está en
las dependencias:

- el script `eas` choca con `node_modules/.bin/eas`;
- EAS CLI no debería instalarse localmente.

Con `pnpm dlx`, los comandos siguen siendo los mismos para el estudiante
(`pnpm eas:login`, `pnpm eas:init`, `pnpm build:apk`), pero no se agrega peso al
proyecto ni se rompe `expo-doctor`.

## Versiones de la app

`app.json` define la versión visible:

```json
"version": "1.0.0"
```

También tiene `android.versionCode: 1` como valor inicial. En EAS el
`versionCode` real se administra de forma remota, así que no hay que cambiarlo a
mano en cada build. EAS puede avisar que el valor local se ignora; se mantiene
solo como referencia inicial.

`eas.json` usa `appVersionSource: "remote"` y `autoIncrement: true`:

- EAS guarda el `versionCode` en su servidor.
- Cada build de `preview` o `production` lo incrementa.
- No tienes que editarlo a mano.

La versión visible (`1.0.0`) sí se cambia en `app.json` cuando corresponda.

## Variables de entorno

`.env` **no se sube** al build porque está en `.gitignore`.

La app funciona sin `.env` porque `api/posts.ts` y `api/auth.ts` tienen URLs
públicas de demostración como fallback. Para usar APIs reales:

1. Configura las variables en EAS:
    ```bash
    pnpm eas env:create
    ```
2. O usa el campo `env` de un perfil en `eas.json`, solo para valores públicos.
3. Recuerda que `EXPO_PUBLIC_*` se incluye en el APK: **nunca pongas secretos**.

## Firma y keystore

En el primer build, EAS pregunta si quiere generar un keystore. Acepta la opción
recomendada. EAS lo guarda en la nube y lo reutiliza en los siguientes builds.

Para revisarlo o descargarlo:

```bash
pnpm eas:credentials
```

No borres el proyecto de EAS ni cambies de cuenta si necesitas actualizar la app
con la misma firma.

## Nombre del paquete

El `android.package` actual es:

```text
ec.edu.istsucua.app
```

Si dos estudiantes instalan sus APK en el mismo dispositivo, Android reemplaza
la app anterior porque el paquete es el mismo. Para prácticas individuales no
hay problema. Si comparten dispositivo, cambia el package en tu repositorio:

```json
"android": {
    "package": "ec.edu.istsucua.tuapellido"
}
```

## Plan gratuito y tiempos

El plan gratuito de Expo incluye:

- **15 builds de Android al mes**.
- Cola de baja prioridad; en horas pico puede tardar **90 minutos o más**.
- Timeout de build de 45 minutos.
- En este proyecto, Gradle tardó aproximadamente **20 minutos**.

Por eso:

- Desarrolla y prueba con `pnpm start` (Expo Go) o `pnpm web`.
- Genera APK solo para una entrega o una prueba final.
- No dejes el build para el último momento.
- Si todo el curso compila a la vez, la cola se hace más larga.

Estado de la cola: <https://expo.dev/eas-build-status>.

## ¿Y compilar localmente?

También existe `eas build --local` o `expo prebuild` + Gradle, pero requiere
Android Studio, JDK, SDK y varios GB de disco. No es necesario para el curso y
no se recomienda para equipos de bajos recursos.

## Problemas frecuentes

| Síntoma                             | Causa probable                     | Solución                                       |
| ----------------------------------- | ---------------------------------- | ---------------------------------------------- |
| `Not logged in`                     | No ejecutaste `pnpm eas:login`     | Inicia sesión y reintenta                      |
| `projectId` faltante                | No ejecutaste `pnpm eas:init`      | Ejecuta `pnpm eas:init`                        |
| Falla al instalar dependencias      | Node/pnpm distintos a los del repo | Revisa `node` y `pnpm` en `eas.json`           |
| `Failed to install pnpm` + `EEXIST` | `corepack: true` junto con `pnpm`  | Quita `corepack`; EAS instala pnpm con npm     |
| `expo-doctor` falla por EAS CLI     | `eas-cli` en `dependencies`        | Quítalo; usa `pnpm dlx` en los scripts         |
| Build en cola mucho tiempo          | Plan gratuito, hora pico           | Espera o compila fuera de horas pico           |
| El APK no instala                   | Origen desconocido bloqueado       | Permite instalar apps del navegador/archivos   |
| Instala y reemplaza otra app        | Mismo `android.package`            | Cambia el package en tu repositorio            |
| Cambió la firma                     | Otro proyecto EAS o keystore       | Usa el mismo proyecto y `pnpm eas:credentials` |

## Reutilizar el proyecto EAS

El vínculo con EAS vive en `app.json`:

```json
"extra": {
    "eas": {
        "projectId": "tu-project-id"
    }
}
```

- Si el proyecto ya existe, no lo crees de nuevo:
  `pnpm eas:init --id <project-id>`.
- Si ya está vinculado, `pnpm eas project:info` muestra la información.
- No borres el proyecto en Expo si quieres conservar el keystore y el historial
  de builds.
- No mezcles el `projectId` de tu cuenta con el de otro estudiante.
- En la plantilla base, el `projectId` no debería estar: cada estudiante usa el
  suyo.

## Resumen de comandos

```bash
pnpm eas:login          # una vez
pnpm eas:init           # una vez por proyecto
pnpm eas:init --id ID   # reutilizar un proyecto existente
pnpm eas project:info   # ver el proyecto vinculado
pnpm build:apk          # APK de prueba/entrega
pnpm build:aab          # AAB para Play Store
pnpm eas:credentials    # gestionar firma
```

## Referencias

- <https://docs.expo.dev/build/setup/>
- <https://docs.expo.dev/build-reference/apk/>
- <https://docs.expo.dev/build/eas-json/>
- <https://expo.dev/pricing>
