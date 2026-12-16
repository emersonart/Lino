[English](../ARCHITECTURE.md) · [Português (BR)](../pt-BR/ARCHITECTURE.md) · **Español**

# Arquitectura de Lino

Lino es un generador de currículums modular, client-first y funcional offline, construido con **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4** y **Zustand**. Toda edición, análisis de archivos, OCR y exportación PDF se ejecuta localmente en el navegador sin dependencias de servidor.

---

## Estructura de Directorios

```text
src/
├── core/
│   ├── config/         # Metadatos públicos del proyecto y autor
│   ├── data/           # Configuración predeterminada y currículums de ejemplo ficticios
│   ├── export/         # Motor directo de exportación PDF con paginación inteligente
│   ├── hooks/          # Hook con caché de estadísticas de GitHub
│   ├── parser/         # Extractores locales de PDF/imagen/texto y parser multilenguaje
│   ├── store/          # Store Zustand con localStorage e historial Undo/Redo
│   ├── types/          # Esquema versionado ResumeDocument y ThemeCustomization
│   └── utils/          # Formato de rangos de fechas y generación de IDs
├── i18n/
│   ├── locales/        # Diccionarios JSON autodescubiertos (en, pt-BR, es)
│   ├── registry.ts     # Cargador import.meta.glob y utilidades de traducción
│   └── useTranslation.ts
├── themes/
│   ├── swiss-grid/     # Tema integrado: carril tipográfico en 2 columnas
│   ├── atlas-sidebar/  # Tema integrado: barra lateral personalizable + columna principal
│   ├── editorial-classic/ # Tema integrado: columna única con serifa
│   ├── rams-mono/      # Tema integrado: ficha técnica en cuadrícula
│   ├── registry.ts     # Autodescubrimiento de temas mediante import.meta.glob
│   ├── shared.ts       # Métricas de papel, densidad, escala, contraste y foto
│   └── types.ts        # Contratos ThemeManifest, ThemeColorSlot y ThemeRenderProps
├── components/
│   ├── about/          # Modal Acerca de Lino (autor, estrellas, repositorio, licencia)
│   ├── editor/         # Acordeones modulares y formularios por sección
│   ├── import/         # Modal de importación (PDF/Imagen/TXT/JSON y pegar texto)
│   ├── preview/        # Mesa de vista previa A4/Carta con zoom y Ajustar
│   ├── settings/       # Idioma de interfaz, idioma del currículum, fechas y títulos
│   ├── themes/         # Panel selector de temas y personalizador dinámico
│   ├── BrandLogo.tsx
│   └── TopBar.tsx
├── styles/
│   ├── tokens.css      # Tokens Swiss Industrial y tema Tailwind v4
│   └── print.css       # Reglas @media print con márgenes dinámicos y protección de huérfanos
└── __tests__/          # Pruebas unitarias con Vitest + Testing Library
```

---

## Decisiones Clave de Arquitectura

### 1. Modelo Versionado (`ResumeDocument`)
- Definido en `src/core/types/resume.ts` con `version: 1` para portabilidad mediante `.lino.json`.
- Orden (`sectionOrder`), visibilidad (`sectionVisibility`), títulos personalizados (`headingOverrides`) y `customSections` permiten que cualquier tema renderice diseños arbitrarios uniformemente.
- Historial Deshacer/Rehacer de hasta 40 pasos en la store.

### 2. Autodescubrimiento Basado en Archivos (Temas e Idiomas)
- **Temas** (`src/themes/registry.ts`): `import.meta.glob('./*/index.ts', { eager: true })`.
- **Idiomas** (`src/i18n/registry.ts`): `import.meta.glob('./locales/*.json', { eager: true })`.
- El idioma de la interfaz (`uiLocale`) es independiente del idioma del contenido (`resume.locale`).

### 3. Pipeline Local de PDF, OCR y Texto Plano
- **PDFs con texto**: procesados localmente mediante `pdfjs-dist` con worker empaquetado por Vite.
- **PDFs escaneados e imágenes**: cuando un PDF contiene poco o ningún texto integrado (`< 40` caracteres/página), las páginas se renderizan en `<canvas>` y se procesan con `tesseract.js`. Imágenes (`PNG`, `JPG`, `WebP`) pasan directo a OCR local.
- **Parser heurístico multilenguaje** (`src/core/parser/resumeParser.ts`): reconoce encabezados en inglés, portugués y español, permitiendo aplicar bloques de forma selectiva (combinar o reemplazar).

### 4. Exportación Directa en PDF y Alternativa de Impresión
- **Exportación directa (`src/core/export/pdfExporter.ts`)**: clona `[data-print-sheet]` en un contenedor fuera de pantalla sin escala (`794×1123 px` para A4 o `816×1056 px` para Carta), aplica márgenes verticales según la densidad (`compact`, `standard`, `comfortable`), empuja bloques `[data-print-avoid-break]` y títulos cercanos al borde a la página siguiente y genera el `.pdf` a `2×` con `html-to-image` + `jsPDF`.
- **Impresión del navegador (`src/styles/print.css`)**: disponible en **Archivo → Imprimir**, usando `@page` dinámico con márgenes por densidad y `break-after: avoid` en encabezados.
