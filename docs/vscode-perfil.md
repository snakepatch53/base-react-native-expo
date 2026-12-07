# Perfil de VS Code y fuente Cascadia Code

Guía **opcional** para tener el mismo entorno de editor que el docente: tema,
iconos, extensiones y la fuente con la que están hechas las capturas del curso.

Si no la sigues, el proyecto funciona igual. La indentación, el formateo y las
reglas de ESLint vienen del repositorio, no del perfil.

---

## 1. Importar el perfil

Enlace del perfil del curso:

<https://vscode.dev/profile/github/8e256a1639f9993fb574151dab6a454d>

1. Abre el enlace en el navegador.
2. Pulsa **Continue**.
3. Elige **crear un perfil nuevo**. No reemplaces tu perfil actual: así no
   pierdes tus atajos, tema ni extensiones.
4. Revisa las extensiones que incluye y pulsa **Install Profile**.
5. VS Code se reinicia con el perfil activo.

### Qué incluye

- **Tema:** Palenight Operator.
- **Iconos:** Material Icon Theme.
- **Extensiones:** ESLint, Prettier, Expo Tools, EditorConfig, Tailwind CSS
  IntelliSense, YAML, GitHub Actions, Live Share, Easy CodeSnap y el paquete de
  idioma español.
- **Ajustes de interfaz:** sidebar a la derecha, minimap desactivado, Cascadia
  Code como fuente, file nesting.

### Qué no incluye

- Indentación de 4 espacios, formateo al guardar, ligaduras y ESLint en modo
  flat config. Eso lo impone el repositorio en `.vscode/settings.json`, y las
  settings del workspace tienen prioridad sobre las del perfil.
- La fuente Cascadia Code. Hay que instalarla aparte (sección 2).

> El perfil es una **foto fija** del momento en que se exportó. Si el docente lo
> actualiza, el enlace cambia.

---

## 2. Instalar Cascadia Code

El perfil configura la fuente así:

```json
"editor.fontFamily": "Cascadia Code, 'Courier New', monospace"
```

Si `Cascadia Code` no está instalada en el sistema, VS Code usa `Courier New`.
No se rompe nada, pero no se ve igual que en clase.

Descarga la última versión desde el repositorio oficial de Microsoft:

<https://github.com/microsoft/cascadia-code/releases>

En el momento de escribir esta guía, el archivo es:

```
CascadiaCode-2407.24.zip
```

### Contenido del ZIP

```
ttf/CascadiaCode.ttf          <- recomendado (fuente variable)
ttf/CascadiaCodeItalic.ttf
ttf/CascadiaMono*.ttf         <- sin ligaduras
ttf/*PL*.ttf                  <- con símbolos Powerline
ttf/*NF*.ttf                  <- con iconos Nerd Font
ttf/static/                   <- instancias estáticas por peso
otf/
woff2/
```

Instala **solo un formato**. Mezclar versiones o formatos puede provocar
problemas de renderizado.

### Windows (10 y 11)

1. Descarga el ZIP y descomprímelo (botón derecho → **Extraer todo**).
2. Entra en la carpeta `ttf`.
3. Selecciona `CascadiaCode.ttf` y `CascadiaCodeItalic.ttf`.
4. Botón derecho → **Install for all users**.
    - Si no tienes permisos de administrador, usa **Install** (solo tu usuario).
5. Reinicia VS Code.

### Linux

```bash
# Dependencia necesaria si no la tienes
sudo apt install unzip

# Instalar solo los .ttf de la raíz de ttf/ (variable + cursiva)
mkdir -p ~/.local/share/fonts/cascadia-code
unzip -jo CascadiaCode-2407.24.zip 'ttf/*.ttf' \
    -d ~/.local/share/fonts/cascadia-code

# Reconstruir la caché de fuentes
fc-cache -f -v

# Verificar
fc-list | grep -i cascadia
```

Para instalarla para todos los usuarios del equipo, usa
`/usr/local/share/fonts/cascadia-code` con `sudo`.

### macOS (referencia)

Doble clic sobre `CascadiaCode.ttf` → **Font Book** → **Install Font**.

### WSL

Si VS Code se ejecuta en **Windows** y el proyecto está en WSL, la fuente debe
instalarse en **Windows**. Instalarla dentro de WSL no la hace visible para la
interfaz de VS Code.

---

## 3. Verificar que se aplicó

1. Reinicia VS Code.
2. Abre la configuración con `Ctrl + ,`.
3. Busca **Font Family**.
4. Debe verse:

    ```
    Cascadia Code, 'Courier New', monospace
    ```

5. Abre un archivo `.tsx`: los caracteres deben verse con la forma de Cascadia
   (por ejemplo, la `l` con cola y la `0` con punto).

En Linux también puedes comprobar que el sistema la reconoce:

```bash
fc-match "Cascadia Code"
```

---

## 4. Problemas frecuentes

### La fuente no aparece en VS Code

- Reinicia VS Code después de instalarla.
- Verifica que instalaste el archivo `.ttf` y no solo lo descomprimiste.
- En Linux, ejecuta `fc-cache -f -v` y vuelve a abrir VS Code.

### Ya tenía Cascadia Code instalada

Desinstala la versión anterior **antes** de instalar la nueva. Tener dos
versiones a la vez es una causa conocida de renderizado incorrecto.

### No veo las ligaduras (`=>`, `!==`, etc.)

El repositorio ya las activa en `.vscode/settings.json`
(`"editor.fontLigatures": true`). Si aun así no las ves:

- Confirma que la fuente instalada es Cascadia Code.
- Reinicia VS Code.

### La terminal no usa la fuente

La terminal tiene su propia configuración:

```json
"terminal.integrated.fontFamily": "'Cascadia Code', monospace"
```

El perfil ya trae una variante de esta línea, pero necesita que la fuente esté
instalada en el sistema.

---

## 5. Capturas de código para tareas

Para entregar fragmentos de código no pegues texto en Word: una captura con
formato se lee mejor y conserva el resaltado de sintaxis.

El perfil incluye **Easy CodeSnap** (`ArthurLobo.easy-codesnap`). También está
en las extensiones recomendadas del repositorio, así que VS Code te la ofrecerá
al abrir el proyecto.

### Instalarla

- Desde la vista de extensiones: busca **Easy CodeSnap** e instálala.
- O desde la terminal:

    ```bash
    code --install-extension ArthurLobo.easy-codesnap
    ```

Necesita VS Code 1.99 o superior. Si no aparece, actualiza VS Code.

### Usarla

1. Selecciona en el editor el fragmento que quieres capturar.
2. Pulsa el **icono de cámara** en la barra de estado. También puedes abrir la
   paleta (`Ctrl+Shift+P`) y ejecutar **Easy CodeSnap**.
3. Ajusta en la ventana de captura:
    - tema y color de fondo;
    - padding y ancho;
    - números de línea;
    - título de la ventana (por ejemplo, `src/app/index.tsx`);
    - resaltado de líneas concretas.
4. Usa el botón de **copiar** para pegarla en Word, o el de **guardar** para
   exportarla como PNG, SVG o WebP.

### Recomendaciones para entregas

- Pon el **nombre del archivo** en el título de la ventana.
- Activa los **números de línea**: permiten al docente referenciar el código.
- Máximo ~40 líneas por captura. Si es más largo, divide en varias imágenes.
- Fondo claro si la tarea se imprime; oscuro si se entrega en digital.
- No captures claves, tokens, correos ni rutas personales.
- La imagen **no reemplaza** el archivo de código: adjunta también el fuente si
  la entrega lo permite.

### Alternativas sin instalar nada

- <https://carbon.now.sh>
- <https://ray.so>

Las dos permiten pegar el código y descargar una imagen con estilo.

---

## 6. Relación con el repositorio

- No cambies `.vscode/settings.json` para “arreglar” el perfil. Ese archivo es
  del proyecto y lo comparten todos; si lo modificas, cambias el entorno de la
  clase.
- Si algo del perfil no te gusta (tema, posición de la sidebar), cámbialo en tu
  perfil: no afecta al código ni a las notas.
- Las reglas que sí importan para entregar son las del repositorio:

    ```bash
    pnpm typecheck && pnpm lint && pnpm format:check
    ```
