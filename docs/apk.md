# Generar un APK con EAS Build

La forma recomendada para este proyecto es **EAS Build en la nube**. No hace
falta Android Studio, JDK, SDK de Android ni compilar en la computadora del
estudiante.

EAS recibe el proyecto, genera la carpeta nativa, firma el APK y devuelve un
enlace de descarga.

## Requisitos

- Node.js 24 y pnpm 12 (los del repo).
- Una cuenta gratuita en <https://expo.dev/signup>.
- Conexión a internet.
- Un dispositivo Android para instalar el APK (o un emulador).

## Instalación

```bash
pnpm install --frozen-lockfile
pnpm eas --version
```

Debe mostrar `eas-cli/28.2.0`.

`eas-cli` es una dependencia de desarrollo: se instala en la computadora para
orquestar el build, pero **no se incluye en el APK**.

## Primera vez: vincular el proyecto

```bash
pnpm eas:login
pnpm eas:init
```

- `eas:login` abre el navegador o pide las credenciales de Expo.
- `eas:init` crea el proyecto en tu cuenta y agrega `extra.eas.projectId` en
  `app.json`.

Ese `projectId` es **de tu cuenta**. Si trabajas en un fork, puedes commitearlo
en tu fork. No lo envíes como PR al repositorio base: cada estudiante debe tener
su propio proyecto EAS.

## Generar el APK

```bash
pnpm build:apk
```

EAS hace lo siguiente:

1. Sube el proyecto.
2. Ejecuta `expo prebuild` para generar el proyecto Android.
3. Instala las dependencias con Node 24 y pnpm 12.
4. Firma con el keystore administrado por EAS.
5. Genera un **APK** con el perfil `preview`.
6. Devuelve una URL y un QR.

Al terminar, descarga el APK desde la URL o escanea el QR. En Android puede
aparecer el aviso de “instalar apps de origen desconocido”; hay que permitirlo
para el navegador o el explorador de archivos.

También puedes instalarlo con `adb`:

```bash
adb install ruta/al/app.apk
```

## Perfiles

`eas.json` tiene dos perfiles:

| Perfil       | Artefacto | Uso                                 |
| ------------ | --------- | ----------------------------------- |
| `preview`    | `.apk`    | Instalación directa en dispositivos |
| `production` | `.aab`    | Google Play Store                   |

Comandos:

```bash
pnpm build:apk    # APK para probar o entregar
pnpm build:aab    # AAB para Play Store
```

El APK del perfil `preview` usa `distribution: "internal"`: EAS genera un enlace
compartible y no pasa por la tienda.

## Plan gratuito de Expo

El plan gratuito incluye **15 builds de Android al mes**. La cola es de baja
prioridad y en horas pico puede tardar **90 minutos o más**. El timeout de un
build es de 45 minutos.

Por eso:

- Desarrolla y prueba con `pnpm start` (Expo Go) o `pnpm web`.
- Genera APK solo para una entrega o una prueba final.
- No dejes el build para el último momento.
- Si todo el curso compila a la vez, la cola se hace más larga.

Puedes revisar el estado de la cola en <https://expo.dev/eas-build-status>.

## Versiones

`app.json` define la versión visible:

```json
"version": "1.0.0"
```

También tiene `android.versionCode: 1` como valor inicial. En EAS el
`versionCode` real se administra de forma remota, así que no hay que cambiarlo a
mano en cada build.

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
hay problema. Si comparten dispositivo, cambia el package en tu fork:

```json
"android": {
    "package": "ec.edu.istsucua.tuapellido"
}
```

## ¿Y compilar localmente?

También existe `eas build --local` o `expo prebuild` + Gradle, pero requiere
Android Studio, JDK, SDK y varios GB de disco. No es necesario para el curso y
no se recomienda para equipos de bajos recursos.

## Problemas frecuentes

| Síntoma                        | Causa probable                     | Solución                                       |
| ------------------------------ | ---------------------------------- | ---------------------------------------------- |
| `Not logged in`                | No ejecutaste `pnpm eas:login`     | Inicia sesión y reintenta                      |
| `projectId` faltante           | No ejecutaste `pnpm eas:init`      | Ejecuta `pnpm eas:init`                        |
| Falla al instalar dependencias | Node/pnpm distintos a los del repo | Revisa `node` y `pnpm` en `eas.json`           |
| Build en cola mucho tiempo     | Plan gratuito, hora pico           | Espera o compila fuera de horas pico           |
| El APK no instala              | Origen desconocido bloqueado       | Permite instalar apps del navegador/archivos   |
| Instala y reemplaza otra app   | Mismo `android.package`            | Cambia el package en tu fork                   |
| Cambió la firma                | Otro proyecto EAS o keystore       | Usa el mismo proyecto y `pnpm eas:credentials` |

## Resumen de comandos

```bash
pnpm eas:login          # una vez
pnpm eas:init           # una vez por proyecto
pnpm build:apk          # APK de prueba/entrega
pnpm build:aab          # AAB para Play Store
pnpm eas:credentials    # gestionar firma
```

## Referencias

- <https://docs.expo.dev/build/setup/>
- <https://docs.expo.dev/build-reference/apk/>
- <https://docs.expo.dev/build/eas-json/>
- <https://expo.dev/pricing>
