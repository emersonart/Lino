# Lino Architecture

Lino is a client-first, offline-capable modular resume builder built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, and **Zustand**. All document editing, parsing, OCR, and PDF export run locally in the browser with zero backend dependencies.

---

## Directory Structure

```text
src/
├── core/
│   ├── data/           # Default customization & localized sample resumes
│   ├── parser/         # Local PDF/image/text extractors & multi-language resume parser
│   ├── store/          # Zustand store with localStorage persistence & undo/redo history
│   ├── types/          # Versioned ResumeDocument & ThemeCustomization TypeScript schema
│   └── utils/          # Date range formatting and ID helpers
├── i18n/
│   ├── locales/        # Auto-discovered locale JSON files (en, pt-BR, es)
│   ├── registry.ts     # import.meta.glob locale loader & translation helpers
│   └── useTranslation.ts
├── themes/
│   ├── swiss-grid/     # Built-in theme: asymmetric two-column rail
│   ├── atlas-sidebar/  # Built-in theme: dark left sidebar + main column
│   ├── editorial-classic/ # Built-in theme: centered serif academic/executive
│   ├── rams-mono/      # Built-in theme: technical grid specification sheet
│   ├── registry.ts     # import.meta.glob theme auto-discovery
│   ├── shared.ts       # Paper metrics, density, font scale, photo & visibility helpers
│   └── types.ts        # ThemeManifest & ThemeRenderProps contracts
├── components/
│   ├── editor/         # Modular section accordions & per-section form editors
│   ├── import/         # File upload (PDF/Image/TXT/JSON) & raw text import modal
│   ├── preview/        # Responsive A4/Letter drafting desk with Fit & zoom controls
│   ├── settings/       # Interface/resume language, date format, & heading overrides
│   ├── themes/         # Theme selector drawer & layout customizer
│   ├── BrandLogo.tsx
│   └── TopBar.tsx
├── styles/
│   ├── tokens.css      # Swiss Industrial design tokens & Tailwind v4 @theme
│   └── print.css       # @media print isolation & scale reset
└── __tests__/          # Vitest + Testing Library unit tests
```

---

## Core Design Decisions

### 1. Versioned Document Model (`ResumeDocument`)
- Stored in `src/core/types/resume.ts` with `version: 1` for forward-compatible `.lino.json` project exports.
- Section ordering (`sectionOrder`), visibility (`sectionVisibility`), heading overrides (`headingOverrides`), and user-defined `customSections` (`custom:<id>`) are first-class fields, allowing every theme to render arbitrary layouts uniformly.
- Undo/redo snapshots (up to 40 steps) are managed directly in `useResumeStore.ts` and excluded from `localStorage` persistence.

### 2. File-Based Auto-Discovery (Themes & Locales)
- **Themes** (`src/themes/registry.ts`): `import.meta.glob('./*/index.ts', { eager: true })` automatically loads every theme directory.
- **Locales** (`src/i18n/registry.ts`): `import.meta.glob('./locales/*.json', { eager: true })` automatically loads every language pack.
- Interface language (`uiLocale`) and resume document language (`resume.locale`) are independent so users can edit an English resume from a Portuguese interface (or vice versa).

### 3. Local PDF, Image OCR, and Plain Text Pipeline
- **Embedded-text PDFs**: Parsed locally via `pdfjs-dist` using a bundled Vite worker (`new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url)`), reconstructing lines from vertical text coordinates.
- **Scanned PDFs & Images**: When a PDF contains little or no embedded text (`< 40` characters/page), pages are rendered to an offscreen `<canvas>` and processed through `tesseract.js` OCR. PNG/JPG/WebP uploads run directly through `tesseract.js`.
- **Heuristic Multi-Language Parser** (`src/core/parser/resumeParser.ts`): Recognizes section headings in English, Portuguese, and Spanish, extracts contact metadata, dates, bullet highlights, skill categories, and languages, and presents each detected block for selective merge or replacement.

### 4. Vector Print-to-PDF Export
- `PreviewDesk` wraps the active theme in `[data-print-sheet]` inside `[data-print-container]`.
- `src/styles/print.css` hides `[data-no-print]` application chrome, resets preview zoom transforms (`transform: none !important`), preserves exact background colors (`print-color-adjust: exact`), and respects dynamic `@page { size: A4 | letter; margin: 0; }` injected by `App.tsx`.
- This guarantees selectable vector text, crisp typography, and accurate page margins in exported PDFs without heavy server-side rendering.
