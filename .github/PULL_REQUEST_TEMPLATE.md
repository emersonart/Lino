## Summary

<!-- Briefly describe what this Pull Request changes and why. -->

## Type of Change

- [ ] New Theme (`src/themes/<theme-id>/`)
- [ ] New Translation / Locale (`src/i18n/locales/<code>.json`)
- [ ] Feature
- [ ] Bug Fix
- [ ] Documentation

## Git Flow Target Check

- [ ] This Pull Request targets the **`develop`** branch (not `main`)
- [ ] Commits are small, atomic, and follow [Conventional Commits](https://www.conventionalcommits.org/)

## Screenshots / Preview (if UI or Theme changed)

<!-- Attach screenshots of Desktop (1280px) and Mobile (390px) or PDF output if applicable. -->

## Verification Checklist

- [ ] `npm run typecheck` passes with 0 errors
- [ ] `npm test -- --run` passes all tests
- [ ] `npm run build` succeeds cleanly
- [ ] `npm audit` reports 0 vulnerabilities
- [ ] New UI strings avoid technical jargon and are localized in `en.json`, `pt-BR.json`, and `es.json`
- [ ] If adding a theme: supports optional profile photo (`hasRenderablePhoto`) and respects `visibleSections`, `getHeading`, `formatRange`, and `colorSlots`
