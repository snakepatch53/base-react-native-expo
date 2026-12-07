# Guía para estudiantes

Esta guía asume que acabas de clonar el repositorio y que **nunca** has
instalado nada de este stack. Sigue los pasos en orden y no te saltes ninguno.

Tiempo estimado la primera vez: 10-15 minutos (la mayoría es la descarga).

---

## 1. Instalar Node.js 24

La versión exacta está en `.nvmrc`: **24.15.0**. Cualquier versión de Node 24
sirve, pero 22 y 26 **no**.

### Windows

Opción recomendada: [fnm](https://github.com/Schniz/fnm) o
[nvm-windows](https://github.com/coreybutler/nvm-windows).

```powershell
# con fnm
fnm install 24.15.0
fnm use 24.15.0

# con nvm-windows
nvm install 24.15.0
nvm use 24.15.0
```

Verifica:

```powershell
node -v
# debe empezar por v24.
```

### Linux

```bash
# con nvm
nvm install 24.15.0
nvm use 24.15.0

# o con fnm
fnm install 24.15.0 && fnm use 24.15.0
```

Si no tienes ninguno de los dos, instala Node desde
<https://nodejs.org/en/download> eligiendo la versión **24 LTS**.

---

## 2. Activar pnpm

El proyecto se instala **solo con pnpm**. `npm install` y `yarn` están
bloqueados a propósito.

**No instales Corepack:** ya viene incluido en Node 24. Solo hay que habilitarlo
para que cree el comando `pnpm`:

```bash
corepack enable
```

La primera vez que uses `pnpm`, descargará la versión fijada en `package.json`
(12.18.0) y la guardará en caché. Si `corepack` no existe o falla (por ejemplo,
por permisos en Windows):

```bash
npm install -g pnpm@12.18.0
```

Verifica:

```bash
pnpm -v
# 12.18.0
```

---

## 3. Instalar dependencias

Desde la raíz del proyecto:

```bash
pnpm install --frozen-lockfile
```

`--frozen-lockfile` es importante: si el lockfile no coincide con
`package.json`, la instalación **falla** en vez de instalar versiones distintas.
Ese error significa que tu copia está desactualizada, no que el proyecto esté
roto.

> Opcional: si quieres el mismo editor que el docente (tema, extensiones y fuente
> Cascadia Code), sigue [`docs/vscode-perfil.md`](vscode-perfil.md).

---

## 4. Ejecutar la app

### En el navegador (camino garantizado)

```bash
pnpm web
```

Abre <http://localhost:8081>.

### En el celular con Expo Go

1. Instala **Expo Go** desde Play Store o App Store.
2. Conéctate a la **misma red Wi-Fi** que tu computador.
3. Ejecuta:

    ```bash
    pnpm start
    ```

4. Escanea el código QR:
    - Android: desde la app Expo Go.
    - iOS: con la cámara del teléfono.

Si el QR no conecta (red del campus, firewall, red invitada), usa el túnel:

```bash
pnpm tunnel
```

El túnel funciona desde cualquier red, pero es más lento.

> **Importante:** Expo Go solo abre la versión más reciente del SDK. Si algún
> día deja de abrir el proyecto, revisa `docs/versions.md` y avisa al docente
> antes de tocar dependencias. Mientras tanto, la web sigue funcionando.

---

## 5. Comandos del día a día

| Comando          | Para qué                                       |
| ---------------- | ---------------------------------------------- |
| `pnpm start`     | Servidor de desarrollo + QR                    |
| `pnpm web`       | Abrir en el navegador                          |
| `pnpm tunnel`    | Servidor accesible desde cualquier red         |
| `pnpm typecheck` | Verificar tipos de TypeScript                  |
| `pnpm lint`      | Revisar el código con ESLint                   |
| `pnpm lint:fix`  | Corregir automáticamente lo que se pueda       |
| `pnpm format`    | Formatear todo con Prettier                    |
| `pnpm test`      | Ejecutar los tests con Jest                    |
| `pnpm check`     | Typecheck + lint + formato + tests             |
| `pnpm doctor`    | Diagnosticar problemas de dependencias/entorno |

Antes de entregar una práctica:

```bash
pnpm check
```

---

## 6. Datos, sesión y persistencia

La app base maneja **usuarios, login y tareas** con SQLite. Es el patrón que
deben seguir para guardar datos en el dispositivo, sin backend:

- `src/db/migrations.ts`: esquema, migraciones y datos de ejemplo.
- `src/features/users/db` y `src/features/tasks/db`: consultas tipadas.
- `src/features/*/hooks`: carga, errores y mutaciones (`useUsers`, `useTasks`).
- `src/stores/session.ts`: sesión global con Zustand + `kv-store`.
- `src/app/(guest)/login.tsx` y `src/app/(auth)/`: rutas públicas y privadas.

Cuentas de prueba (contraseña `demo123`):

- `ana@istsucua.edu.ec`
- `luis@istsucua.edu.ec`
- `maria@istsucua.edu.ec`

Funciona en Expo Go y en web. Guías completas:
[`docs/sqlite.md`](sqlite.md), [`docs/arquitectura.md`](arquitectura.md) y
[`docs/estado.md`](estado.md).

Para datos simples (tema, preferencias, sesión) usa `expo-sqlite/kv-store`. Si la
app necesita compartir datos entre dispositivos, la API REST se desarrolla
aparte.

> La autenticación es una **demo local**. En una app real se valida en un
> backend y las rutas también se protegen del lado del servidor.

### Identidad de tu app

Cambia `name`, `slug` y `scheme` en `app.json`:

```json
{
    "expo": {
        "name": "Mi App",
        "slug": "mi-app-nombre-apellido",
        "scheme": "miapp"
    }
}
```

El `slug` debe ser único: si dos estudiantes publican con el mismo, chocan.

---

## 7. Reglas del proyecto

1. **Solo pnpm.** No generes `package-lock.json` ni `yarn.lock`.
2. **No actualices dependencias por tu cuenta.** Ni `npm update`, ni
   `expo install --fix`, ni editar versiones a mano. Si necesitas una librería,
   primero consulta al docente.
3. **Solo librerías compatibles con Expo Go.** Todo el SDK de Expo funciona.
   Librerías de terceros con código nativo (por ejemplo, mapas o pagos) no
   abrirán en Expo Go.
4. **No subas `.env`.** Usa `.env.example` como plantilla.
5. Antes de hacer commit: `pnpm typecheck && pnpm lint`.
6. **Estilos con Tailwind.** Usa `className` y los tokens de
   `src/global.css`. No agregues `StyleSheet.create` ni hexadecimales sueltos.
   Guía: [`docs/estilos.md`](estilos.md).

---

## 8. Problemas frecuentes

### "Este proyecto usa pnpm, no npm ni yarn"

Estás usando el gestor equivocado. Ejecuta `corepack enable` y vuelve a intentar
con `pnpm install --frozen-lockfile`.

### "Unsupported engine" o "engine-strict"

Tu Node no es la versión 24. Cambia con `nvm use 24.15.0` o `fnm use 24.15.0`.

### `ERR_PNPM_OUTDATED_LOCKFILE`

Tu copia local está desactualizada respecto al repositorio:

```bash
git pull
pnpm install --frozen-lockfile
```

### La app no carga cambios o da errores raros

Limpia la caché de Metro:

```bash
pnpm start -c
```

### "Port 8081 is already in use"

Ya hay otro servidor corriendo. Cierra la otra terminal o:

```bash
pnpm start --port 8082
```

### El QR no conecta en el celular

1. Verifica que estén en la misma red.
2. Permite Node en el firewall de Windows.
3. Usa `pnpm tunnel`.

### Expo Go muestra "project is incompatible"

La app de la tienda ya no soporta el SDK del proyecto. No cambies dependencias:
avisa al docente. Mientras tanto usa `pnpm web`.

---

## 9. Editor recomendado (opcional)

El curso tiene un perfil de VS Code con tema, iconos y extensiones. Incluye la
fuente Cascadia Code (hay que instalarla aparte) y **Easy CodeSnap** para hacer
capturas de código presentables en las tareas.

Instrucciones completas, incluidas la instalación de la fuente desde el
repositorio oficial de Microsoft y el uso de Easy CodeSnap:
[`docs/vscode-perfil.md`](vscode-perfil.md).
