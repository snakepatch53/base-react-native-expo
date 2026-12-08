# Estilos con Tailwind (Uniwind)

La app usa **Tailwind CSS 4** mediante **Uniwind**. No hay `StyleSheet.create` en
el proyecto: todos los estilos se escriben con clases en el prop `className`.

```tsx
<View className="rounded-2xl bg-white p-4 dark:bg-card-dark">
    <Text className="text-base text-ink dark:text-ink-dark">Hola</Text>
</View>
```

Uniwind traduce las clases a estilos de React Native en tiempo de build (Metro)
y a CSS en web. No usa Babel ni cambia el React Compiler.

## Componentes

Los componentes de React Native aceptan `className` directamente:

- `View`, `Text`, `Text` anidado, `Pressable`, `ScrollView`, `TextInput`,
  `Image`, `ActivityIndicator` (color), `KeyboardAvoidingView`, `FlatList`
  (con `contentContainerClassName`).

Los componentes de terceros no lo aceptan por defecto. Se envuelven una vez:

```tsx
import { SafeAreaView } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

const StyledSafeAreaView = withUniwind(SafeAreaView);

<StyledSafeAreaView className="flex-1 bg-surface dark:bg-surface-dark">
```

Si solo necesitas un objeto de estilos (por ejemplo, para una API que no acepta
clases), usa `useResolveClassNames`:

```tsx
const icon = useResolveClassNames('text-ink-muted dark:text-ink-muted-dark') as {
    color?: string;
};

<SymbolView tintColor={icon.color} />;
```

## Dónde vive un componente

La primera división es el **ámbito de acceso**:

```
ui/
├── session/      # primitivo exclusivo del área autenticada
├── guest/        # primitivo exclusivo del área pública
└── common/       # compartido

layout/
├── session/
├── guest/
└── common/

components/
├── session/      # componente reutilizable en 2+ páginas autenticadas
├── guest/        # componente reutilizable en 2+ páginas públicas
└── common/       # compartido
```

Regla rápida:

- `ui` → primitivos visuales (`Button`, `TextField`, `Card`, `Avatar`).
- `layout` → estructura de pantalla (`Screen`, `ScreenHeader`).
- `components` → composiciones reutilizables (`Icon`, `ThemeToggle`, `TaskItem`).
- `features/<ámbito>/<ruta>` → solo lo usa una página y no se reutiliza.
- Si una pieza de `features` se usa en otra página, se mueve a `components`,
  `ui`, `layout` o `hooks`.

Detalles en [`docs/arquitectura.md`](arquitectura.md).

## Tipografía

La app usa **Inter** en los pesos 400, 500, 600 y 700. Es una fuente open source
(SIL OFL), legible en tamaños pequeños y con buen soporte para español.

- Se carga con `useFonts` en `src/app/_layout.tsx` desde
  `@expo-google-fonts/inter`.
- La familia se define en `src/global.css`:

    ```css
    @theme {
        --font-sans: 'Inter';
    }
    ```

- `font-sans` aplica la familia; `font-medium`, `font-semibold` y `font-bold`
  aplican los pesos 500, 600 y 700.
- React Native **no hereda estilos**, así que existe un wrapper:
  `src/ui/common/text.tsx`. Ese `Text` aplica `font-sans` siempre.

```tsx
import { Text } from '@/ui/common/text';

<Text className="text-lg font-semibold text-ink dark:text-ink-dark">Hola</Text>;
```

- Importa `Text` desde `@/ui/common/text`, **no** desde `react-native`.
- `TextField` ya aplica `font-sans` al `TextInput`.
- Para otro componente que use `TextInput`, agrega `font-sans` a su `className`.

### ¿Por qué `useFonts`?

El config plugin de `expo-font` es más eficiente en builds nativos, pero **no
funciona en Expo Go**. Como el curso usa Expo Go y web, se carga en runtime con
`useFonts`, igual que Ionicons. Si más adelante se crea un development build, se
puede migrar al plugin sin cambiar las clases.

Si la fuente falla al cargar, el layout deja renderizar la app con la fuente del
sistema (`fontsLoaded || fontError`), en vez de quedarse en blanco.

### Agregar otra fuente

1. Instala el paquete o copia los archivos a `assets/fonts`.
2. Agrega los pesos en el `useFonts` de `src/app/_layout.tsx`.
3. Define otra familia en `@theme`, por ejemplo `--font-display: 'Manrope'`.
4. Crea una clase o wrapper si esa familia debe aplicarse de forma global.

## Combinar clases con `cn`

`src/lib/utils.ts` exporta `cn`, que une **`clsx` + `tailwind-merge`**:

```ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
```

- `clsx` limpia valores falsy y acepta strings, arrays y objetos.
- `tailwind-merge` resuelve conflictos: se queda con la última clase que gana.
- Úsalo cuando un componente reciba `className` o tenga clases condicionales.

```tsx
import { cn } from '@/lib/utils';

<View
    className={cn(
        'rounded-xl border p-4',
        isActive && 'border-brand-green bg-brand-green-soft',
        className,
    )}
/>;
```

Ejemplos:

```ts
cn('p-2', 'p-4'); // 'p-4'
cn('bg-white', 'bg-surface'); // 'bg-surface'
cn('text-sm', false && 'hidden', undefined); // 'text-sm'
```

No concatenes plantillas para clases condicionales:

```tsx
// Evítalo
className={`p-4 ${isActive ? 'bg-brand-green-soft' : ''} ${className}`}

// Mejor
className={cn('p-4', isActive && 'bg-brand-green-soft', className)}
```

`tailwind-merge` 3.x soporta Tailwind v4 y los colores personalizados del
`@theme` funcionan sin configuración extra. Si se agregan escalas personalizadas
de spacing, font-size, etc., habría que extender su configuración.

`prettier-plugin-tailwindcss` está configurado con `"tailwindFunctions": ["cn"]`,
así que también ordena las clases dentro de `cn(...)`.

## Tokens de la marca

Definidos en `src/global.css` dentro de `@theme`:

| Token                          | Valor                 | Uso                                |
| ------------------------------ | --------------------- | ---------------------------------- |
| `brand-green`                  | `#009a22`             | identidad, acentos, fondos         |
| `brand-green-dark`             | `#007a1b`             | botones y texto verde sobre blanco |
| `brand-green-soft`             | `#e6f5ea`             | chips y fondos suaves              |
| `brand-navy`                   | `#202986`             | títulos y enlaces                  |
| `brand-navy-soft`              | `#e8e9f7`             | fondos suaves                      |
| `surface` / `surface-dark`     | `#f6f8f7` / `#0b1220` | fondo de pantalla                  |
| `card` / `card-dark`           | `#ffffff` / `#151c2c` | tarjetas                           |
| `ink` / `ink-dark`             | `#101828` / `#f2f4f7` | texto principal                    |
| `ink-muted` / `ink-muted-dark` | `#5b6472` / `#9aa4b2` | texto secundario                   |

Para agregar un color, añade la variable en `@theme` y usa la clase:

```css
@theme {
    --color-brand-yellow: #f5b301;
}
```

```tsx
<View className="bg-brand-yellow" />
```

## Modo oscuro

Uniwind registra los temas `light`, `dark` y `system`. Usa el prefijo `dark:` y
no dupliques lógica de tema en los componentes:

```tsx
<Text className="text-ink dark:text-ink-dark">Hola</Text>
```

El tema inicial sigue la apariencia del sistema (`userInterfaceStyle:
"automatic"`). El proyecto incluye `ThemeToggle`
(`src/components/common/theme-toggle.tsx`), que alterna claro → oscuro → sistema.
En web está en la barra de navegación; en móvil, en las pantallas.

Para cambiarlo desde código:

```ts
import { Uniwind } from 'uniwind';

Uniwind.setTheme('dark'); // 'light' | 'dark' | 'system'
```

## Selectores de plataforma

Puedes ajustar por plataforma sin `Platform.select`:

```tsx
<View className="px-4 pt-6 pb-28 web:pt-24" />
```

Disponibles: `web:`, `ios:`, `android:`, `native:` y `tv:`.

## Iconos

Usamos **Ionicons** a través del paquete que Expo recomienda hoy:

```bash
pnpm add @react-native-vector-icons/ionicons
```

No uses `@expo/vector-icons`: Expo lo va a deprecar. El paquete nuevo se usa
igual, con los mismos nombres.

El proyecto tiene un wrapper que resuelve el color desde Uniwind:

```tsx
import { Icon } from '@/components/common/icon';

<Icon name="camera" size={20} className="text-brand-navy dark:text-white" />;
```

- Los nombres están tipados (`IoniconsIconName`), así que TypeScript avisa si
  escribes uno que no existe.
- Catálogo: <https://icons.expo.fyi/Index> → **Ionicons** (1.357 iconos).
- Tamaños recomendados: 16 (texto pequeño), 20 (general), 24 (destacado).
- La fuente se precarga en `src/app/_layout.tsx` para que los iconos no
  aparezcan vacíos al iniciar.
- Si un icono puntual no existe en Ionicons, se puede agregar otro set de
  `@react-native-vector-icons` sin cambiar el wrapper.

## Vista web

En el navegador la app se muestra dentro de un **marco de teléfono de 430×844 px**
centrado, con la barra de navegación **abajo**, para que se vea igual que en el
celular. En un teléfono real ocupa todo el ancho. El marco se define con clases
`web:sm:` en `src/app/_layout.tsx`; en pantallas menores a 640 px no se dibuja.

Las barras de scroll del navegador están ocultas en `src/global.css` para
mantener la ilusión de móvil.

La barra de tabs también es única: es el `Tabs` de Expo Router (JavaScript) en
`src/app/(session)/_layout.tsx`, así que los cambios aplican a web, iOS y Android.

Si una pantalla se ve mal solo en web, revisa que no dependa del ancho del
viewport: diseña primero para móvil y ajusta con `web:` cuando haga falta.

## Formato e imports

Prettier se encarga de dos cosas además del formato:

- **Imports**: `prettier-plugin-organize-imports` los ordena, combina y elimina
  los que no se usan.
- **Clases**: `prettier-plugin-tailwindcss` ordena las clases Tailwind.

El orden de los plugins en `.prettierrc` importa: **Tailwind debe ir último**.

No actives `source.organizeImports` de VS Code: duplicaría el trabajo y podría
pelearse con Prettier. Con `editor.formatOnSave` y Prettier es suficiente.

## Reglas del proyecto

1. **No usar `StyleSheet.create`.** Si necesitas estilos, son clases.
2. **No construir clases dinámicamente** (`bg-${color}`). Tailwind no las
   detecta. Usa una clase completa por rama:
    ```tsx
    <View className={done ? 'bg-brand-green-soft' : 'bg-card'} />
    ```
3. **Mantén los tokens en `global.css`.** No repitas hexadecimales en los
   componentes.
4. **El orden de las clases lo pone Prettier** (`prettier-plugin-tailwindcss`).
   No lo ordenes a mano.
5. Para props que no son `style` (colores de `TextInput`, íconos nativos), usa
   `*ClassName` con prefijo `accent-` o `useResolveClassNames`.
6. **Usa `cn` para clases condicionales o cuando un componente reciba
   `className`.** No concatenes strings con plantillas.

## Verificación

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm web
```

O todo junto con `pnpm check`.

Si una clase no se aplica:

- revisa que esté escrita completa y que el archivo esté dentro de `src/`;
- confirma que el servidor de Metro se reinició después de cambiar `global.css`;
- recuerda que Uniwind genera `src/uniwind-types.d.ts` al arrancar Metro. Si
  borras ese archivo, vuelve a ejecutar `pnpm start` para regenerarlo.
