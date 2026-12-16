**English** · [Português (BR)](pt-BR/THEMES.md) · [Español](es/THEMES.md)

# Creating Themes for Lino

Lino uses a **file-based, auto-discovered theme architecture**. Any valid theme folder placed inside `src/themes/` is automatically discovered, registered in the Theme Drawer, and tested — without editing any central registry or switch statement.

---

## 1. Quick Start

Create a new directory under `src/themes/` using a URL-safe kebab-case ID (for example `src/themes/nordic-minimal/`):

```text
src/themes/
└── nordic-minimal/
    ├── manifest.json       # Theme metadata and default customization values
    ├── ThemeLayout.tsx     # React component rendering the resume sheet
    └── index.ts            # Entrypoint exporting defineTheme(...)
```

That's it. Run `npm run dev` and your theme appears automatically in the **Themes & Layout** panel.

---

## 2. `manifest.json` Specification

```json
{
  "id": "nordic-minimal",
  "name": "Nordic Minimal",
  "description": "Clean single-column layout with generous whitespace and hairline dividers.",
  "author": "Your Name",
  "version": "1.0.0",
  "tags": ["minimal", "single-column", "clean"],
  "layoutType": "single-column",
  "supportsPhoto": true,
  "defaultPhotoShape": "rounded",
  "defaultAccent": "#0F1115",
  "defaultDensity": "standard",
  "defaultShowSectionNumbers": false,
  "accentPresets": [
    { "label": "Ink", "value": "#0F1115" },
    { "label": "Proofreader Red", "value": "#D9381E" }
  ]
}
```

### Field Reference

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique identifier matching the folder name (`kebab-case`). |
| `name` | `string` | Display name shown in the Theme Drawer and toolbar. |
| `description` | `string` | Concise 1-sentence summary of the theme's visual style. |
| `author` | `string` | Author name or GitHub handle. |
| `version` | `string` | Semver string (`"1.0.0"`). |
| `tags` | `string[]` | Descriptive tags (e.g. `["sidebar", "modern"]`). |
| `layoutType` | `'two-column-rail' \| 'sidebar' \| 'single-column' \| 'technical-grid'` | Controls the schematic thumbnail rendered in the Theme Drawer. |
| `supportsPhoto` | `boolean` | Set `true` if your layout supports an optional profile photo. |
| `defaultPhotoShape` | `'square' \| 'rounded' \| 'circle'` | Default frame shape when a photo is enabled. |
| `defaultAccent` | `string` | Default hex accent color applied when the user activates this theme. |
| `defaultDensity` | `'compact' \| 'standard' \| 'comfortable'` | Default spacing density. |
| `defaultShowSectionNumbers` | `boolean` | Whether numbered indices (`01`, `02`) appear by default. |
| `accentPresets` | `Array<{ label: string; value: string }>` | Curated color swatches shown in the Theme Customizer. |
| `colorSlots` *(optional)* | `ThemeColorSlot[]` | Extra customizable color controls automatically rendered in the Theme Customizer (e.g. sidebar background, header strip, structural rules). |

### Optional `colorSlots` Schema

Themes that support multiple customizable colors (such as a sidebar background or header tint) can declare `colorSlots` in `manifest.json`:

```json
"colorSlots": [
  {
    "key": "sidebarBg",
    "label": "Sidebar background",
    "labels": {
      "en": "Sidebar background",
      "pt-BR": "Fundo da barra lateral",
      "es": "Fondo de barra lateral"
    },
    "defaultValue": "#161920",
    "presets": [
      { "label": "Linotype Dark", "value": "#161920" },
      { "label": "Light Mist", "value": "#F2F4F7" }
    ]
  }
]
```

Inside `ThemeLayout.tsx`, read the user's selected color with `resolveThemeColor(manifest, customization, 'sidebarBg', '#161920')` and adapt foreground text contrast using `isLightColor(color)` from `../shared`.

---

## 3. `index.ts` Entrypoint

```ts
import manifest from './manifest.json';
import { NordicMinimalLayout } from './ThemeLayout';
import { defineTheme, type ThemeManifest } from '../types';

export default defineTheme({
  manifest: manifest as ThemeManifest,
  Component: NordicMinimalLayout,
});
```

> **Note:** `src/themes/registry.ts` discovers modules matching `./*/index.ts` via `import.meta.glob` and expects a `default` export created with `defineTheme(...)`.

---

## 4. `ThemeLayout.tsx` Contract

Your layout component receives `ThemeRenderProps`:

```ts
export interface ThemeRenderProps {
  resume: ResumeDocument;
  customization: ThemeCustomization;
  getHeading: (sectionId: SectionId) => string;
  formatRange: (start?: string, end?: string, current?: boolean) => string;
  visibleSections: SectionId[];
}
```

### Required Behaviors

Every contributed theme **must** follow these rules so user customizations always work reliably:

1. **Render from `visibleSections` in order**  
   Use `getRenderableBodySections(resume, visibleSections)` from `../shared` so hidden or empty sections are automatically omitted and user drag-and-drop ordering is preserved.

2. **Support `customSections`**  
   Always handle `isCustomSectionId(sectionId)` by looking up the matching entry in `resume.customSections`.

3. **Respect `getHeading(sectionId)` and `formatRange(...)`**  
   Never hardcode English section headings (`"Experience"`, `"Education"`) or `"Present"`. Always call `getHeading(sectionId)` and `formatRange(exp.startDate, exp.endDate, exp.current)`.

4. **Make profile photos optional and graceful**  
   Use `hasRenderablePhoto(resume, customization)` and `getPhotoBorderRadius(customization.photoShape)` from `../shared`. When `showPhoto` is `false` or `resume.contact.photo` is `null`, the header must collapse cleanly with zero empty boxes or broken layout.

5. **Apply user customization tokens**  
   - `customization.accentColor`: Apply via inline `style` (`color`, `borderColor`, `backgroundColor`) rather than hardcoded Tailwind colors.
   - `customization.themeColors`: Use `resolveThemeColor(manifest, customization, slotKey, defaultValue)` and `isLightColor(...)` for any declared `colorSlots`.
   - `customization.density`: Use `getDensityMetrics(customization.density)` from `../shared`.
   - `customization.fontScale`: Multiply base pixel sizes using `getFontScaleFactor(customization.fontScale)`.
   - `customization.showSectionNumbers`: Toggle section index numbers (`01`, `02`, ...).

6. **Print & PDF safety**  
   - Add `data-print-avoid-break` to individual experience, project, education, and custom items so entries do not split awkwardly across PDF pages.
   - Avoid `overflow: hidden` on multi-page vertical containers or fixed `height: 100vh`.
   - Use explicit hex colors on the resume sheet (`#FFFFFF`, `#0F1115`, `#525866`) so printed output is independent of app UI themes.

---

## 5. Verification Checklist

Before opening a Pull Request with a new theme:

1. Verify `npm run typecheck` passes with zero errors.
2. Run `npm test -- --run` — `src/__tests__/themeRegistry.test.ts` automatically discovers your theme and tests rendering it **with and without a photo**.
3. Preview both **A4** and **US Letter** paper sizes and verify `Export PDF` print preview looks clean across 1–2 pages.
