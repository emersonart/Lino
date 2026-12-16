<div align="center">
  <img src="public/favicon.svg" alt="Lino Logo" width="56" />
  <h1>lino</h1>
  <p><strong>Open-source modular resume builder with file-based extensible themes, local PDF/OCR import, and multi-language support.</strong></p>

  <p>
    <a href="https://github.com/emersonart/Lino/stargazers">
      <img src="https://img.shields.io/github/stars/emersonart/Lino?style=flat-square&color=D9381E&labelColor=0F1115" alt="GitHub Stars" />
    </a>
    <a href="https://github.com/emersonart/Lino/network/members">
      <img src="https://img.shields.io/github/forks/emersonart/Lino?style=flat-square&color=525866&labelColor=0F1115" alt="GitHub Forks" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-0F1115?style=flat-square" alt="MIT License" />
    </a>
    <a href="CONTRIBUTING.md">
      <img src="https://img.shields.io/badge/PRs-welcome-0F1115?style=flat-square" alt="PRs Welcome" />
    </a>
  </p>

  <p>
    <a href="#features">Features</a> ·
    <a href="#built-in-themes">Themes</a> ·
    <a href="#quick-start">Quick Start</a> ·
    <a href="docs/THEMES.md">Create a Theme</a> ·
    <a href="CONTRIBUTING.md">Contributing</a>
  </p>

  <p>
    <strong>English</strong> ·
    <a href="README.pt-BR.md">Português (BR)</a> ·
    <a href="README.es.md">Español</a>
  </p>
</div>

---

![Lino Desktop Workspace](docs/assets/workspace-desktop.png)

## Overview

**Lino** is a local-first, privacy-respecting resume workspace designed for clarity and speed. Edit modular sections on the left, preview calibrated **A4** or **US Letter** output in real time on the right, import existing resumes from **PDF, scanned images (OCR), or plain text**, and download calibrated multi-page PDFs directly from your browser.

All data stays on your device — no accounts, no tracking, and no server uploads.

---

## Features

- **Modular Drag-and-Drop Editor**: Reorder built-in sections (`Contact & Links`, `Summary`, `Experience`, `Projects`, `Skills`, `Education`, `Courses`, `Languages`, `Additional Info`), toggle visibility, override headings, or create unlimited **custom sections**.
- **Mobile-First Workspace**: Dedicated segmented navigation (`Editor`, `Preview`, `Themes`) and touch-friendly controls for editing and previewing on phones and tablets.
- **Extensible File-Based Theme Engine**: Drop a theme folder into `src/themes/` and Lino discovers it automatically — customize colors, typography scale, spacing density, paper size, section numbering, and optional profile photos.
- **Local PDF, Image OCR & Text Import**: Upload embedded-text PDFs, scanned PDFs/images (`PNG`, `JPG`, `WebP`) via client-side OCR, or paste raw resume text to populate sections selectively.
- **Multi-Language Interface & Content**: Switch interface language (`EN`, `PT-BR`, `ES`) independently from resume section headings and regional date formats (`YYYY`, `MM/YYYY`, `DD.MM.YYYY`).
- **Portable Projects & Direct PDF Export**: Save and reopen `.lino.json` project files, undo/redo up to 40 steps, and download calibrated A4/US Letter PDFs with smart page-break protection (plus a native Print fallback).

---

## Screenshots

### Theme Selector & Layout Customizer
Switch between distinct full-layout themes and adjust paper size, spacing density, accent color, typography scale, section numbers, and optional profile photos.

![Themes & Layout Customizer](docs/assets/themes-showcase.png)

### PDF, Image OCR & Text Import
Extract contact details, experience, education, skills, and languages locally on your device, then selectively merge or replace sections.

![PDF & OCR Import Modal](docs/assets/import-modal.png)

### Mobile Workspace
Full editing, live sheet preview, and theme customization tailored for narrow viewports.

<div align="center">
  <img src="docs/assets/workspace-mobile.png" alt="Lino Mobile Workspace" width="340" />
</div>

---

## Built-in Themes

| Theme | Layout Style | Photo Support | Description |
| :--- | :--- | :---: | :--- |
| **Swiss Grid** | Two-column typographic rail | Optional | Bold asymmetric header with crisp `1px` structural rules and numbered section indices. |
| **Atlas Sidebar** | Dark sidebar + main column | Optional | High-contrast `#161920` sidebar for contact, skills, courses, and languages. |
| **Editorial Classic** | Single-column serif | Optional | Centered `Newsreader` serif header and classical reading rhythm for academic/executive CVs. |
| **Rams Mono** | Technical grid spec sheet | Optional | Bordered header metadata grid and monospace dates inspired by technical specification sheets. |

Want to contribute a new theme? Read the **[Theme Authoring Guide](docs/THEMES.md)**.

---

## Quick Start

### Prerequisites
- Node.js `>= 22.13` (Node 24 LTS recommended)
- npm `>= 10`

### Setup & Run (Without Docker)

```bash
git clone https://github.com/emersonart/Lino.git
cd Lino
npm install
npm run dev
```

For production static hosting without Docker, build `dist/` with `npm run build` and serve it with any web server (Nginx, Caddy, Cloudflare Pages, Netlify, Vercel).

### Optional: Docker Deployment

Lino includes a multi-stage, non-root, read-only Nginx container with strict security headers and `/healthz`:

```bash
docker compose up -d --build
```

Access the app on `http://localhost:8080` (override port with `LINO_PORT=3000 docker compose up -d`). Place it behind a TLS/HTTPS reverse proxy (Caddy, Traefik, or Nginx) when exposing to the public internet.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local development server |
| `npm run build` | Type-check and build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run strict TypeScript checking (`tsc --noEmit`) |
| `npm test -- --run` | Run automated unit test suite with Vitest |

---

## Documentation

- **[Theme Authoring Guide](docs/THEMES.md)** ([PT-BR](docs/pt-BR/THEMES.md) · [ES](docs/es/THEMES.md)) — Folder structure, `manifest.json` schema, `colorSlots`, layout props, photo handling, and print rules.
- **[Architecture Overview](docs/ARCHITECTURE.md)** ([PT-BR](docs/pt-BR/ARCHITECTURE.md) · [ES](docs/es/ARCHITECTURE.md)) — Data model, auto-discovery, PDF/OCR pipeline, and direct PDF export engine.
- **[Multi-Language Guide](docs/I18N.md)** ([PT-BR](docs/pt-BR/I18N.md) · [ES](docs/es/I18N.md)) — Adding new interface and resume translations.
- **[Contributing, PR Guide & Code Rules](CONTRIBUTING.md)** ([PT-BR](docs/pt-BR/CONTRIBUTING.md) · [ES](docs/es/CONTRIBUTING.md)) — Git Flow model, PR checklist, and code quality standards.
- **[Changelog](CHANGELOG.md)** · **[Code of Conduct](CODE_OF_CONDUCT.md)** · **[Security Policy](SECURITY.md)**

---

## Author

Created and maintained by **Emerson Dantas** ([@emersonart](https://github.com/emersonart)).

---

## License

Released under the [MIT License](LICENSE).
