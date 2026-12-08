# Guía para estudiantes

Esta guía empieza desde cero: instalar Git, clonar el proyecto, crear tu propio
repositorio, instalar Node/pnpm y levantar la app. Sigue los pasos en orden y no
te saltes ninguno.

Tiempo estimado la primera vez: 20-30 minutos (la mayoría es la descarga).

---

## 1. Clonar el proyecto y crear tu repositorio

En este curso **cada estudiante tendrá su propio repositorio independiente**.
No vas a trabajar directamente sobre el repositorio base.

**No necesitas hacer fork.** El único flujo del curso es clonar el repositorio
base y eliminar `.git` para independizarte.

### 1.1 Instalar Git

**Windows:** descarga Git for Windows desde
<https://git-scm.com/download/win> e instala con las opciones por defecto.
Después abre una terminal nueva y verifica:

```powershell
git --version
```

Si el comando no existe, cierra y vuelve a abrir la terminal.

**macOS:**

```bash
xcode-select --install
# o
brew install git
```

**Linux (Debian/Ubuntu):**

```bash
sudo apt install git
```

Verifica en todos los casos:

```bash
git --version
```

### 1.2 Configurar tu identidad

Git necesita saber quién hace los commits:

```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu-correo@ejemplo.com"
```

### 1.3 Clonar el repositorio base

Pide al docente la URL del repositorio base y ejecuta:

```bash
git clone <URL-DEL-REPOSITORIO-BASE>
cd base-react-native-expo
```

### 1.4 Eliminar la referencia al repositorio base

Este paso hace que el proyecto sea **tuyo** y no tenga relación con el
repositorio original.

**Windows PowerShell:**

```powershell
Remove-Item -Recurse -Force .git
```

**macOS / Linux:**

```bash
rm -rf .git
```

Comprueba que ya no es un repositorio Git:

```bash
git status
```

Debe responder algo como `not a git repository`.

> Haz esto solo en tu copia clonada. Nunca borres el `.git` del repositorio
> original o del repositorio del docente.

### 1.5 Crear tu repositorio en GitHub

1. Inicia sesión en <https://github.com>.
2. Crea un repositorio nuevo.
3. Usa un nombre como `base-react-native-expo-tuapellido`.
4. **No** marques “Add a README”, “Add .gitignore” ni “Choose a license”.
   El repositorio debe quedar vacío.

### 1.6 Inicializar y subir tu proyecto

```bash
git init
git add .
git commit -m "Proyecto inicial"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
git push -u origin main
```

La primera vez, Git Credential Manager abrirá el navegador para que inicies
sesión en GitHub. Autoriza el acceso y vuelve a la terminal.

Verifica que el remoto sea el tuyo:

```bash
git remote -v
```

Debe aparecer tu usuario y tu repositorio.

> Si GitHub te muestra un README porque creaste el repositorio con contenido,
> el `push` será rechazado. Lo más simple es crear otro repositorio vacío.

---

## 2. Instalar Node.js 24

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

## 3. Activar pnpm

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

## 4. Instalar dependencias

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

## 5. Ejecutar la app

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

## 6. Comandos del día a día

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

### Generar un APK

El APK se genera en la nube con EAS Build; no necesitas Android Studio.

```bash
pnpm eas:login     # una vez
pnpm eas:init      # una vez por proyecto
pnpm build:apk     # APK de prueba/entrega
```

`eas:init` vincula tu repositorio con tu cuenta de Expo y agrega un `projectId`
en `app.json`. Ese cambio es tuyo y forma parte de tu repositorio.

El plan gratuito incluye **15 builds de Android al mes**, con cola de baja
prioridad. Por eso: desarrolla con Expo Go o web y genera APK solo para la
entrega. No lo dejes para el último momento.

Guía paso a paso: [`docs/apk.md`](apk.md).
Detalles técnicos: [`docs/apk-avanzado.md`](apk-avanzado.md).

---

## 7. Datos, sesión y persistencia

La app base maneja **usuarios, login y tareas** con SQLite. Es el patrón que
deben seguir para guardar datos en el dispositivo, sin backend:

- `src/db/migrations.ts`: esquema, migraciones y datos de ejemplo.
- `src/db/users.ts` y `src/db/tasks.ts`: consultas tipadas.
- `src/hooks/session/users` y `src/hooks/session/tasks`: carga, errores y
  mutaciones (`useUsers`, `useTasks`).
- `src/hooks/guest/use-sign-in.ts`: login local.
- `src/stores/session.ts`: sesión global con Zustand + `kv-store`.
- `src/app/(guest)/login.tsx` y `src/app/(session)/`: rutas públicas y privadas.

### Dónde va mi código

La primera pregunta es el **ámbito**:

- ¿Solo se usa con sesión? → `session`.
- ¿Solo se usa sin sesión? → `guest`.
- ¿Se comparte? → `common`.

Después, la capa:

- SQL → `src/db`.
- HTTP → `src/api`.
- Hook → `src/hooks/<ámbito>/<dominio>`.
- Primitivo visual → `src/ui/<ámbito>`.
- Estructura de pantalla → `src/layout/<ámbito>`.
- Componente reutilizable en 2+ páginas → `src/components/<ámbito>/<dominio>`.
- Solo lo usa una página → `src/features/<ámbito>/<ruta>`.

Ejemplo: `UserCard` solo lo usa la lista de usuarios, así que vive en
`src/features/session/users/index/user-card.tsx`. `TaskItem` lo usan dos
páginas, así que vive en `src/components/session/tasks/task-item.tsx`.

La guía completa está en [`docs/arquitectura.md`](arquitectura.md).

Cuentas de prueba (contraseña `demo123`):

- `ana@istsucua.edu.ec`
- `luis@istsucua.edu.ec`
- `maria@istsucua.edu.ec`

En la pantalla de login puedes usar los botones **Copiar** para pegar el correo
y la contraseña sin escribirlos.

Funciona en Expo Go y en web. Guías completas:
[`docs/sqlite.md`](sqlite.md), [`docs/arquitectura.md`](arquitectura.md) y
[`docs/estado.md`](estado.md).

Para datos simples (tema, preferencias, sesión) usa `expo-sqlite/kv-store`. Si la
app necesita datos que viven en un servidor, la base ya incluye una capa con
TanStack Query y un cliente HTTP en la tab **API**; revisa [`docs/api.md`](api.md)
y el archivo `.env.example`.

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

## 8. Reglas del proyecto

1. **Solo pnpm.** No generes `package-lock.json` ni `yarn.lock`.
2. **No actualices dependencias por tu cuenta.** Ni `npm update`, ni
   `expo install --fix`, ni editar versiones a mano. Si necesitas una librería,
   primero consulta al docente.
3. **Solo librerías compatibles con Expo Go.** Todo el SDK de Expo funciona.
   Librerías de terceros con código nativo (por ejemplo, mapas o pagos) no
   abrirán en Expo Go.
4. **No subas `.env`.** Usa `.env.example` como plantilla.
5. Antes de hacer commit: `pnpm check`.
6. **Estilos con Tailwind.** Usa `className` y los tokens de
   `src/global.css`. No agregues `StyleSheet.create` ni hexadecimales sueltos.
   Guía: [`docs/estilos.md`](estilos.md).
7. **Tipografía con Inter.** Importa `Text` desde `@/ui/common/text`, no desde
   `react-native`. El wrapper aplica la fuente y los pesos (`font-medium`,
   `font-semibold`, `font-bold`).
8. **Clases condicionales con `cn`.** Importa `cn` desde `@/lib/utils` cuando
   haya condiciones o un `className` externo. No concatenes strings.

---

## 9. Problemas frecuentes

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

## 10. Editor recomendado (opcional)

El curso tiene un perfil de VS Code con tema, iconos y extensiones. Incluye la
fuente Cascadia Code (hay que instalarla aparte) y **Easy CodeSnap** para hacer
capturas de código presentables en las tareas.

Instrucciones completas, incluidas la instalación de la fuente desde el
repositorio oficial de Microsoft y el uso de Easy CodeSnap:
[`docs/vscode-perfil.md`](vscode-perfil.md).
