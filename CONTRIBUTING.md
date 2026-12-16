# Contributing to Lino

Contributions are welcome — whether you are adding a new resume theme, translating the interface into another language, improving PDF/OCR extraction, or fixing bugs.

## Git Flow Branching Model

This repository follows **Git Flow**:

- `main`: Production-ready releases (`vX.Y.Z` tags). Never commit directly to `main`.
- `develop`: Integration branch for completed features and fixes.
- `feature/<name>`: Branch off `develop` for new features (e.g. `feature/theme-nordic-minimal`, `feature/locale-fr`).
- `fix/<name>`: Branch off `develop` for non-urgent bug fixes.
- `release/vX.Y.Z`: Branch off `develop` when preparing a tagged release, merged into both `main` and `develop`.
- `hotfix/<name>`: Branch off `main` for urgent production fixes, merged into both `main` and `develop`.

## Commit Style

Please write **small, atomic commits** using [Conventional Commits](https://www.conventionalcommits.org/):

- `feat(themes): add Nordic Minimal theme`
- `feat(i18n): add French locale dictionary`
- `fix(parser): handle multi-line date ranges in education`
- `docs: update theme authoring checklist`
- `test: add parser regression case for Spanish headings`

## Local Development

```bash
npm install
npm run dev
```

## Verification Before Opening a PR

Run all checks locally before pushing:

```bash
npm run typecheck
npm test -- --run
npm run build
```

## Guides

- [Creating & Contributing Themes](docs/THEMES.md)
- [Adding a New Language](docs/I18N.md)
- [Architecture Overview](docs/ARCHITECTURE.md)
