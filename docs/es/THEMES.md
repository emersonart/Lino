[English](../THEMES.md) · [Português (BR)](../pt-BR/THEMES.md) · **Español**

# Creando Temas para Lino

Lino utiliza una **arquitectura de temas basada en archivos y autodescubrimiento**. Cualquier carpeta de tema válida ubicada dentro de `src/themes/` se descubre automáticamente, aparece en el selector de temas y se incluye en las pruebas — sin modificar ningún registro central.

---

## 1. Inicio Rápido

Crea un nuevo directorio dentro de `src/themes/` con un identificador en `kebab-case` (por ejemplo `src/themes/nordic-minimal/`):

```text
src/themes/
└── nordic-minimal/
    ├── manifest.json       # Metadatos del tema y valores predeterminados
    ├── ThemeLayout.tsx     # Componente React que renderiza la hoja
    └── index.ts            # Punto de entrada exportando defineTheme(...)
```

¡Listo! Ejecuta `npm run dev` y el tema aparecerá automáticamente en **Temas y Diseño**.

---

## 2. Especificación de `manifest.json`

```json
{
  "id": "nordic-minimal",
  "name": "Nordic Minimal",
  "description": "Diseño limpio de una sola columna con espaciado amplio y divisores finos.",
  "author": "Tu Nombre",
  "version": "1.0.0",
  "tags": ["minimal", "single-column", "clean"],
  "layoutType": "single-column",
  "supportsPhoto": true,
  "defaultPhotoShape": "rounded",
  "defaultAccent": "#0F1115",
  "defaultDensity": "standard",
  "defaultShowSectionNumbers": false,
  "accentPresets": [
    { "label": "Tinta", "value": "#0F1115" },
    { "label": "Rojo Corrector", "value": "#D9381E" }
  ],
  "colorSlots": [
    {
      "key": "headerBg",
      "label": "Header background",
      "labels": {
        "en": "Header background",
        "pt-BR": "Fundo do cabeçalho",
        "es": "Fondo del encabezado"
      },
      "defaultValue": "#FFFFFF",
      "presets": [
        { "label": "Blanco", "value": "#FFFFFF" },
        { "label": "Gris Técnico", "value": "#F2F3F5" }
      ]
    }
  ]
}
```

### Referencia de Campos

| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `string` | Identificador único igual al nombre de la carpeta (`kebab-case`). |
| `name` | `string` | Nombre mostrado en el selector de temas y en la barra de vista previa. |
| `description` | `string` | Resumen breve (1 frase) del estilo visual. |
| `author` | `string` | Nombre del autor o usuario de GitHub. |
| `version` | `string` | Versión semántica (`"1.0.0"`). |
| `tags` | `string[]` | Etiquetas descriptivas (`["sidebar", "modern"]`). |
| `layoutType` | `'two-column-rail' \| 'sidebar' \| 'single-column' \| 'technical-grid'` | Define la miniatura esquemática mostrada en el panel de temas. |
| `supportsPhoto` | `boolean` | Marca `true` si el tema admite foto de perfil opcional. |
| `defaultPhotoShape` | `'square' \| 'rounded' \| 'circle'` | Forma predeterminada de la foto cuando está activa. |
| `defaultAccent` | `string` | Color hexadecimal aplicado por defecto al activar el tema. |
| `defaultDensity` | `'compact' \| 'standard' \| 'comfortable'` | Densidad de espaciado predeterminada. |
| `defaultShowSectionNumbers` | `boolean` | Indica si los índices (`01`, `02`) se muestran por defecto. |
| `accentPresets` | `Array<{ label: string; value: string }>` | Paleta sugerida en el personalizador. |
| `colorSlots` *(opcional)* | `ThemeColorSlot[]` | Controles adicionales de color declarados por el tema (ej. fondo de barra lateral, líneas) renderizados automáticamente en el panel. |

---

## 3. Punto de Entrada (`index.ts`)

```ts
import manifest from './manifest.json';
import { NordicMinimalLayout } from './ThemeLayout';
import { defineTheme, type ThemeManifest } from '../types';

export default defineTheme({
  manifest: manifest as ThemeManifest,
  Component: NordicMinimalLayout,
});
```

---

## 4. Contrato de `ThemeLayout.tsx`

Tu componente recibe `ThemeRenderProps`:

```ts
export interface ThemeRenderProps {
  resume: ResumeDocument;
  customization: ThemeCustomization;
  getHeading: (sectionId: SectionId) => string;
  formatRange: (start?: string, end?: string, current?: boolean) => string;
  visibleSections: SectionId[];
}
```

### Reglas Obligatorias

1. **Renderiza desde `visibleSections` en orden**  
   Usa `getRenderableBodySections(resume, visibleSections)` de `../shared` para respetar el orden definido por el usuario y omitir secciones ocultas o vacías.

2. **Soporta `customSections`**  
   Maneja siempre `isCustomSectionId(sectionId)` buscando la sección en `resume.customSections`.

3. **Usa `getHeading(sectionId)` y `formatRange(...)`**  
   Nunca escribas títulos fijos (`"Experiencia"`, `"Educación"`) ni `"Presente"` directamente en el componente.

4. **Foto de perfil opcional y adaptable**  
   Usa `hasRenderablePhoto(resume, customization)` y `getPhotoBorderRadius(customization.photoShape)` de `../shared`. Si no hay foto o está oculta, el encabezado debe colapsar limpiamente sin espacios rotos.

5. **Aplica personalizaciones y contraste seguro**  
   - `customization.accentColor` mediante `style` en línea.
   - `resolveThemeColor(manifest, customization, slotKey, defaultValue)` e `isLightColor(color)` de `../shared` para adaptar el contraste cuando el usuario elija colores claros u oscuros en `colorSlots`.
   - `getDensityMetrics(customization.density)` y `getFontScaleFactor(customization.fontScale)`.
   - `customization.showSectionNumbers` para mostrar u ocultar los índices.

6. **Seguridad para Impresión y PDF**  
   - Añade `data-print-avoid-break` en cada entrada de experiencia, proyecto, educación y sección personalizada para evitar cortes en medio de un bloque durante la paginación.
   - Evita `overflow: hidden` vertical o alturas fijas (`100vh`).

---

## 5. Lista de Verificación

1. `npm run typecheck` pasa sin errores.
2. `npm test -- --run` — `src/__tests__/themeRegistry.test.ts` prueba automáticamente el tema **con y sin foto**.
3. Verifica **Exportar PDF** con contenido largo (2+ páginas) en **A4** y **Carta**.
