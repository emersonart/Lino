**English** · [Português (BR)](docs/pt-BR/CONTRIBUTING.md) · [Español](docs/es/CONTRIBUTING.md)

# Contributing to Lino

Thank you for contributing to **Lino**! Whether you are building a new resume theme, adding a translation, improving PDF/OCR extraction, or fixing a bug, please follow the workflow and standards below.

By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## 1. Git Flow Branching Model

This repository follows **Git Flow**:

- **`main`**: Production-ready releases (`vX.Y.Z` tags). Never open PRs directly against `main`.
- **`develop`**: Active integration branch. **All Pull Requests must target `develop`.**
- **`feature/<name>`** (or `feat/<name>`): New features, themes, or translations branched off `develop` (e.g. `feat/theme-nordic-minimal`, `feat/locale-fr`).
- **`fix/<name>`**: Non-urgent bug fixes branched off `develop`.
- **`docs/<name>`**: Documentation updates branched off `develop`.
- **`release/vX.Y.Z`**: Release stabilization branch created from `develop` and merged into both `main` and `develop`.
- **`hotfix/<name>`**: Urgent production fix branched off `main` and merged into both `main` and `develop`.

---

## 2. How to Open a Pull Request (Step-by-Step)

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/<your-username>/Lino.git
   cd Lino
   git remote add upstream https://github.com/emersonart/Lino.git
   ```
2. **Sync `develop`** and create a focused branch from it:
   ```bash
   git checkout develop
   git pull upstream develop
   git checkout -b feat/my-change
   ```
3. **Install dependencies & run locally**:
   ```bash
   npm install
   npm run dev
   ```
4. **Commit atomically** using [Conventional Commits](https://www.conventionalcommits.org/):
   - One logical unit of work per commit (do not bundle unrelated changes).
   - Examples:
     - `feat(themes): add Nordic Minimal theme`
     - `feat(i18n): add French locale dictionary`
     - `fix(parser): handle multi-line date ranges in education`
     - `docs: update theme authoring checklist`
     - `test: add parser regression case for Spanish headings`
5. **Run all verification checks locally before pushing**:
   ```bash
   npm run typecheck
   npm test -- --run
   npm run build
   npm audit
   ```
6. **Push your branch & open a Pull Request**:
   - Push to your fork: `git push -u origin feat/my-change`
   - On GitHub, set the base branch to **`develop`** (not `main`).
   - Fill out `.github/PULL_REQUEST_TEMPLATE.md` completely and attach screenshots for UI or theme changes.

---

## 3. Code Rules & Quality Standards

### TypeScript & Architecture
- **Strict TypeScript**: `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`. Never use `any` or `@ts-ignore`.
- **Single-purpose modules**: Keep components and helpers focused and cohesive; avoid duplicating logic across themes or editors.
- **No external runtime tracking or backend calls** for user resume data — everything (editing, OCR, PDF parsing, PDF export) must stay client-side.

### UI & Design System Rules
- Follow the **Swiss Industrial Drafting System** tokens in [src/styles/tokens.css](src/styles/tokens.css):
  - Sharp functional corners (`2px`–`4px`); **never** use pill buttons (`rounded-full`) on UI controls.
  - Flat `1px` borders (`border-outline`), zero gradients, zero glassmorphism.
  - Mobile usability is mandatory: test at `390×844` with zero horizontal overflow and `>= 40px` touch targets.
- **Zero technical jargon in the UI**: Never expose file paths, library names, schema internals, or developer terminology in user-facing labels.
- **Always localize new UI strings** across all built-in locales (`src/i18n/locales/en.json`, `pt-BR.json`, `es.json`).

### Theme Contribution Rules
- Drop new themes into `src/themes/<theme-id>/` (`manifest.json`, `ThemeLayout.tsx`, `index.ts`) — never hardcode theme imports.
- Themes must support **optional** profile photos (`hasRenderablePhoto`) and gracefully collapse without broken gaps when disabled.
- Use `getRenderableBodySections`, `isCustomSectionId`, `getHeading`, `formatRange`, `resolveThemeColor`, and `isLightColor` for contrast safety.
- Add `data-print-avoid-break` to individual entries so multi-page PDF export does not slice items in half.

### Testing Requirements
- Every bug fix in `core/` or `parser/` must include a regression test in `src/__tests__/`.
- Every new theme is automatically verified by `src/__tests__/themeRegistry.test.ts` (with and without photo).

---

## 4. Versioning & Release Policy

Lino follows [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`):

- **Batch changes in `develop`**: Merged PRs accumulate in `develop` and are logged under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md). Do not cut a release tag for every individual PR or docs-only change.
- **`PATCH` (`1.5.x`)**: Bug fixes, security patches, and maintenance updates.
- **`MINOR` (`1.x.0`)**: Backwards-compatible feature batches (new themes, new locales, editor or exporter enhancements — minor numbers continue past `1.9.0` to `1.10.0`, etc.).
- **`MAJOR` (`x.0.0`)**: Breaking changes to `.lino.json` (`version` bump) or the `ThemeManifest` / `ThemeRenderProps` contract.
- **Release checklist** (on `release/vX.Y.Z` branched from `develop`):
  1. Update `"version"` in `package.json` and sync `package-lock.json` (`npm install --package-lock-only`).
  2. Move `## [Unreleased]` items in `CHANGELOG.md` into `## [X.Y.Z] - YYYY-MM-DD`.
  3. Run `npm audit`, `npm run typecheck`, `npm test -- --run`, and `npm run build`.
  4. Merge `--no-ff` into `main`, create annotated tag `vX.Y.Z`, and merge `--no-ff` back into `develop`.

---

## 5. Guides

- [Creating & Contributing Themes](docs/THEMES.md)
- [Adding a New Language](docs/I18N.md)
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Changelog](CHANGELOG.md)
- [Security Policy](SECURITY.md)
