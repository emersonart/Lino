# Changelog

All notable changes to **Lino** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

## [1.5.4] - 2026-12-16

### Fixed
- Added `https://fonts.googleapis.com` and `https://fonts.gstatic.com` to Docker Nginx CSP `connect-src` so `html-to-image` embeds Google Fonts during PDF export instead of falling back to mismatched system fonts (fixing overlapping text in exported PDFs).
- Fixed PDF pagination for two-column CSS grid sections (such as Swiss Grid) so promoted section headings keep-with-next cleanly without disabling page-break protection for individual entries inside the section.

## [1.5.3] - 2026-12-16

### Fixed
- Fixed Docker Nginx MIME type mapping for `.mjs` files (`text/javascript`), restoring PDF.js worker loading and PDF/OCR import in containerized deployments.
- Preserved `server`-level security headers on `index.html` (`expires -1`) and added `blob:` to CSP `script-src` for Tesseract.js worker compatibility.

## [1.5.2] - 2026-12-16

### Fixed
- Regenerated `package-lock.json` cleanly for `node:24-alpine` (`npm ci`) compatibility, resolving `@emnapi/*` lockfile mismatch in Docker/Coolify deployments.

## [1.5.1] - 2026-12-16

### Added
- Added `.env.example` for optional `docker-compose.yml` port configuration (`LINO_PORT=8080`) with `.gitignore` exception `!.env.example`.
- Documented the Semantic Versioning (`MAJOR.MINOR.PATCH`) and Git Flow release policy in `CONTRIBUTING.md`, `docs/pt-BR/CONTRIBUTING.md`, and `docs/es/CONTRIBUTING.md`.

### Changed
- Synchronized `package.json` and `package-lock.json` versions with Git release tags (`1.5.1`) and added an `[Unreleased]` section to `CHANGELOG.md`.

## [1.5.0] - 2026-12-16

### Security & Deployment
- Added strict client-side import/input sanitization (`src/core/utils/sanitize.ts`) blocking unsafe image data URLs (`svg+xml`, `javascript:`, remote URLs), invalid CSS color values, oversized files, and prototype-pollution keys in `.lino.json` imports.
- Added optional non-root, read-only Docker deployment (`Dockerfile`, `docker-compose.yml`, `docker/nginx.conf`, `.dockerignore`) with CSP and security headers, plus documentation in `README.md`, `README.pt-BR.md`, `README.es.md`, and `SECURITY.md`.

## [1.4.0] - 2026-12-16

### Added
- GitHub Pull Request template, Issue templates (Bug, Feature, Theme Submission), and GitHub Actions CI workflow (`.github/`).
- `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`, and expanded `CONTRIBUTING.md` with step-by-step PR workflow and code rules.
- Complete **Português (BR)** (`README.pt-BR.md`, `docs/pt-BR/*`) and **Español** (`README.es.md`, `docs/es/*`) documentation with cross-language links across all docs.

## [1.3.0] - 2026-12-16

### Added
- Declarative `colorSlots` support in theme `manifest.json` files (`sidebarBg`, `headerBg`, `ruleColor`, `headingColor`).
- Dynamic color slot controls and live miniature preview updates in `ThemeDrawer`.
- Relative-luminance contrast helper (`isLightColor`) so light/dark backgrounds automatically adapt foreground text and chips.

## [1.2.2] - 2026-12-16

### Added
- Responsive GitHub Star shortcut in `TopBar` with cached live star count (`useGitHubStats`).
- Live Stars/Forks chips, Issues link, and Star CTA inside `AboutModal`.
- `flat-square` GitHub Stars, Forks, License, and PRs badges in `README.md`.

## [1.2.1] - 2026-12-16

### Fixed
- Applied density-scaled top and bottom margins (`compact`, `standard`, `comfortable`) on every PDF page in `pdfExporter.ts`.
- Prevented orphaned section headings (`h1`/`h2`/`h3`) and added density-based `@page` margins in `print.css` for native browser printing.

## [1.2.0] - 2026-12-16

### Added
- Project & Author attribution config (`src/core/config/project.ts`), `AboutModal`, editor footer links, and `## Author` section in `README.md`.

## [1.1.2] - 2026-12-16

### Security
- Upgraded `pdfjs-dist` (`6.5.438`), `vitest` (`5.1.2`), `vite` (`8.4.4`), `@vitejs/plugin-react` (`6.3.1`), and `jsdom` (`29.1.1`) to resolve all `npm audit` vulnerabilities (`0 vulnerabilities`).
- Added `"engines": { "node": ">=22.13.0" }`.

## [1.1.1] - 2026-12-16

### Changed
- Replaced sample resumes and test fixtures with clearly fictional placeholder personas (`John Doe`, `Fulano de Tal`, `Juan Pérez`) and `example.com` domains.
- Regenerated README screenshots with fictional placeholder data.

## [1.1.0] - 2026-12-16

### Added
- Direct client-side PDF download engine (`pdfExporter.ts` using `html-to-image` + `jsPDF`) with smart page-break protection and loading indicator.
- CORS font attribute (`crossorigin="anonymous"`) and horizontal print clipping fixes.

## [1.0.0] - 2026-12-16

### Added
- Initial release of **Lino** modular resume builder with Git Flow setup.
- Modular drag-and-drop section editor (9 built-in sections + unlimited custom sections, Undo/Redo, `.lino.json` save/open).
- Auto-discovered file-based theme engine with 4 distinct built-in themes (`Swiss Grid`, `Atlas Sidebar`, `Editorial Classic`, `Rams Mono`) and optional profile photo support.
- Local PDF, image OCR (`tesseract.js`), and raw text importer with multi-language heuristic parsing.
- Auto-discovered multi-language system (`en`, `pt-BR`, `es`).
