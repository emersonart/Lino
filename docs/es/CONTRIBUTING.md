[English](../../CONTRIBUTING.md) · [Português (BR)](../pt-BR/CONTRIBUTING.md) · **Español**

# Cómo Contribuir a Lino

¡Gracias por contribuir a **Lino**! Ya sea creando un nuevo tema, añadiendo una traducción, mejorando la extracción PDF/OCR o corrigiendo errores, sigue el flujo y las reglas descritas a continuación.

Al participar en este proyecto, aceptas cumplir nuestro [Código de Conducta](../../CODE_OF_CONDUCT.md).

---

## 1. Modelo de Ramas (Git Flow)

Este repositorio sigue **Git Flow**:

- **`main`**: Releases estables de producción (`vX.Y.Z`). Nunca abras Pull Requests directamente contra `main`.
- **`develop`**: Rama principal de integración. **Todos los Pull Requests deben apuntar a `develop`.**
- **`feat/<nombre>`** (o `feature/<nombre>`): Nuevas funcionalidades, temas o traducciones creadas desde `develop` (ej. `feat/theme-nordic-minimal`, `feat/locale-fr`).
- **`fix/<nombre>`**: Corrección de errores no urgentes desde `develop`.
- **`docs/<nombre>`**: Actualizaciones de documentación desde `develop`.
- **`release/vX.Y.Z`**: Rama de estabilización creada desde `develop` y fusionada tanto en `main` como en `develop`.
- **`hotfix/<nombre>`**: Corrección urgente creada desde `main` y fusionada en `main` y `develop`.

---

## 2. Guía Paso a Paso para Abrir un Pull Request (PR)

1. **Haz Fork y clona** el repositorio:
   ```bash
   git clone https://github.com/<tu-usuario>/Lino.git
   cd Lino
   git remote add upstream https://github.com/emersonart/Lino.git
   ```
2. **Sincroniza `develop`** y crea una rama dedicada:
   ```bash
   git checkout develop
   git pull upstream develop
   git checkout -b feat/mi-cambio
   ```
3. **Instala dependencias y ejecuta en local**:
   ```bash
   npm install
   npm run dev
   ```
4. **Realiza commits atómicos** siguiendo [Conventional Commits](https://www.conventionalcommits.org/):
   - Una única unidad lógica de cambio por commit.
   - Ejemplos:
     - `feat(themes): add Nordic Minimal theme`
     - `feat(i18n): add French locale dictionary`
     - `fix(parser): handle multi-line date ranges in education`
     - `docs: update theme authoring checklist`
     - `test: add parser regression case for Spanish headings`
5. **Ejecuta todas las verificaciones locales antes de subir**:
   ```bash
   npm run typecheck
   npm test -- --run
   npm run build
   npm audit
   ```
6. **Sube tu rama y abre el Pull Request**:
   - Sube a tu fork: `git push -u origin feat/mi-cambio`
   - En GitHub, selecciona **`develop`** como rama base (destino).
   - Completa la lista de verificación de `.github/PULL_REQUEST_TEMPLATE.md` y adjunta capturas si modificaste UI o temas.

---

## 3. Reglas de Código y Estándares de Calidad

### TypeScript y Arquitectura
- **TypeScript estricto**: `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`. Prohibido usar `any` o `@ts-ignore`.
- **Módulos cohesivos**: evita duplicar lógica entre temas o editores; reutiliza utilidades de `src/themes/shared.ts` y `src/core/`.
- **Privacidad 100% local**: nunca envíes datos del currículum, PDFs o imágenes a servidores externos.

### Reglas de Interfaz y Sistema de Diseño
- Sigue los tokens del **Swiss Industrial Drafting System** en [src/styles/tokens.css](../../src/styles/tokens.css):
  - Esquinas funcionales rectas (`2px`–`4px`); **nunca** uses botones en píldora (`rounded-full`) en los controles de interfaz.
  - Bordes planos de `1px` (`border-outline`), sin degradados ni glassmorphism.
  - Usabilidad móvil obligatoria: valida en `390×844` sin desbordamiento horizontal y con áreas táctiles cómodas.
- **Cero jerga técnica en la interfaz**: nunca expongas rutas de archivos, nombres de librerías internas o detalles técnicos al usuario final.
- **Traduce siempre los nuevos textos de UI** en todos los idiomas integrados (`en.json`, `pt-BR.json`, `es.json`).

### Reglas para Nuevos Temas
- Añade el tema en `src/themes/<theme-id>/` (`manifest.json`, `ThemeLayout.tsx`, `index.ts`) — nunca agregues importaciones manuales en registros centrales.
- Soporta foto de perfil **opcional** (`hasRenderablePhoto`) sin dejar huecos ni cajas rotas cuando está desactivada.
- Respeta `getRenderableBodySections`, `isCustomSectionId`, `getHeading`, `formatRange`, `resolveThemeColor` e `isLightColor`.
- Marca cada elemento individual con `data-print-avoid-break` para una paginación limpia en PDF.

### Requisitos de Pruebas
- Toda corrección en `core/` o `parser/` debe incluir una prueba de regresión en `src/__tests__/`.
- Todo tema nuevo es validado automáticamente por `src/__tests__/themeRegistry.test.ts`.

---

## 4. Política de Versionado y Releases

Lino sigue [Semantic Versioning (SemVer)](https://semver.org/) (`MAJOR.MINOR.PATCH`):

- **Acumulación en `develop`**: Los PRs aceptados se acumulan en `develop` bajo `## [Unreleased]` en [CHANGELOG.md](../../CHANGELOG.md). No generes un tag por cada PR aislado o cambio exclusivo de documentación.
- **`PATCH` (`1.5.x`)**: Correcciones de errores, parches de seguridad y mantenimiento.
- **`MINOR` (`1.x.0`)**: Lotes de nuevas funcionalidades retrocompatibles (nuevos temas, idiomas, mejoras del editor/exportador — los números continúan tras `1.9.0` hacia `1.10.0`, etc.).
- **`MAJOR` (`x.0.0`)**: Cambios incompatibles en `.lino.json` o en el contrato `ThemeManifest` / `ThemeRenderProps`.
- **Checklist de release** (en `release/vX.Y.Z` creada desde `develop`):
  1. Actualiza `"version"` en `package.json` y sincroniza `package-lock.json` (`npm install --package-lock-only`).
  2. Mueve los elementos de `## [Unreleased]` en `CHANGELOG.md` a `## [X.Y.Z] - AAAA-MM-DD`.
  3. Ejecuta `npm audit`, `npm run typecheck`, `npm test -- --run` y `npm run build`.
  4. Haz merge `--no-ff` en `main`, crea el tag anotado `vX.Y.Z` y haz merge `--no-ff` de vuelta en `develop`.

---

## 5. Guías Relacionadas

- [Guía de Creación de Temas](THEMES.md)
- [Guía Multilenguaje](I18N.md)
- [Descripción de la Arquitectura](ARCHITECTURE.md)
- [Changelog](../../CHANGELOG.md)
- [Política de Seguridad](../../SECURITY.md)
