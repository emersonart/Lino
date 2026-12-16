[English](../../CONTRIBUTING.md) · **Português (BR)** · [Español](../es/CONTRIBUTING.md)

# Como Contribuir para o Lino

Obrigado por contribuir com o **Lino**! Seja criando um novo tema, traduzindo a interface, melhorando o extrator de PDF/OCR ou corrigindo bugs, siga o fluxo e as regras abaixo.

Ao participar deste projeto, você concorda com o nosso [Código de Conduta](../../CODE_OF_CONDUCT.md).

---

## 1. Modelo de Branches (Git Flow)

Este repositório adota o **Git Flow**:

- **`main`**: Releases de produção (`vX.Y.Z`). Nunca abra Pull Requests diretamente para `main`.
- **`develop`**: Branch principal de integração. **Todos os Pull Requests devem apontar para `develop`.**
- **`feat/<nome>`** (ou `feature/<nome>`): Novas funcionalidades, temas ou traduções a partir de `develop` (ex.: `feat/theme-nordic-minimal`, `feat/locale-fr`).
- **`fix/<nome>`**: Correções de bugs a partir de `develop`.
- **`docs/<nome>`**: Melhorias na documentação a partir de `develop`.
- **`release/vX.Y.Z`**: Branch de estabilização de versão criada a partir de `develop` e mesclada em `main` e `develop`.
- **`hotfix/<nome>`**: Correção urgente criada a partir de `main` e mesclada em `main` e `develop`.

---

## 2. Passo a Passo para Abrir um Pull Request (PR)

1. **Faça um Fork e clone** o repositório:
   ```bash
   git clone https://github.com/<seu-usuario>/Lino.git
   cd Lino
   git remote add upstream https://github.com/emersonart/Lino.git
   ```
2. **Atualize `develop`** e crie uma branch dedicada:
   ```bash
   git checkout develop
   git pull upstream develop
   git checkout -b feat/minha-contribuicao
   ```
3. **Instale as dependências e rode localmente**:
   ```bash
   npm install
   npm run dev
   ```
4. **Faça commits atômicos** seguindo [Conventional Commits](https://www.conventionalcommits.org/):
   - Cada commit deve conter apenas **uma unidade lógica de alteração**.
   - Exemplos:
     - `feat(themes): add Nordic Minimal theme`
     - `feat(i18n): add French locale dictionary`
     - `fix(parser): handle multi-line date ranges in education`
     - `docs: update theme authoring checklist`
     - `test: add parser regression case for Spanish headings`
5. **Execute todas as verificações antes de enviar**:
   ```bash
   npm run typecheck
   npm test -- --run
   npm run build
   npm audit
   ```
6. **Envie sua branch e abra o Pull Request**:
   - Envie para o seu fork: `git push -u origin feat/minha-contribuicao`
   - No GitHub, selecione **`develop`** como branch de destino (base).
   - Preencha o checklist de `.github/PULL_REQUEST_TEMPLATE.md` e anexe prints caso altere UI ou temas.

---

## 3. Regras de Código e Padrões de Qualidade

### TypeScript e Arquitetura
- **TypeScript estrito**: `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`. Não utilize `any` nem `@ts-ignore`.
- **Módulos coesos**: evite duplicação de lógica entre temas ou editores; reutilize utilitários de `src/themes/shared.ts` e `src/core/`.
- **Privacidade 100% local**: nunca envie dados do currículo, PDFs ou imagens para servidores externos.

### Regras de Interface e Design System
- Siga os tokens do **Swiss Industrial Drafting System** em [src/styles/tokens.css](../../src/styles/tokens.css):
  - Cantos funcionais retos (`2px`–`4px`); **nunca** use botões em pílula (`rounded-full`) nos controles de UI.
  - Bordas planas de `1px` (`border-outline`), sem gradientes e sem glassmorphism.
  - Usabilidade mobile obrigatória: valide em `390×844` sem scroll horizontal e com alvos de toque confortáveis.
- **Zero jargão técnico na interface**: não exponha caminhos de arquivo, nomes de bibliotecas internas ou termos técnicos para o usuário final.
- **Traduza sempre novos textos de UI** nos dicionários nativos (`en.json`, `pt-BR.json`, `es.json`).

### Regras para Novos Temas
- Coloque o tema em `src/themes/<theme-id>/` (`manifest.json`, `ThemeLayout.tsx`, `index.ts`) — nunca faça import manual em registro central.
- Suporte foto de perfil **opcional** (`hasRenderablePhoto`) sem deixar lacunas ou caixas vazias quando desativada.
- Respeite `getRenderableBodySections`, `isCustomSectionId`, `getHeading`, `formatRange`, `resolveThemeColor` e `isLightColor`.
- Marque itens individuais com `data-print-avoid-break` para paginação limpa em PDF.

### Requisitos de Testes
- Correções em `core/` ou `parser/` devem incluir teste de regressão em `src/__tests__/`.
- Novos temas são validados automaticamente por `src/__tests__/themeRegistry.test.ts`.

---

## 4. Política de Versionamento e Releases

O Lino segue o [Versionamento Semântico (SemVer)](https://semver.org/) (`MAJOR.MINOR.PATCH`):

- **Acúmulo em `develop`**: PRs aceitos acumulam em `develop` e são registrados em `## [Unreleased]` no [CHANGELOG.md](../../CHANGELOG.md). Não gere uma nova tag a cada PR isolado ou alteração apenas de documentação.
- **`PATCH` (`1.5.x`)**: Correções de bugs, patches de segurança e ajustes de manutenção.
- **`MINOR` (`1.x.0`)**: Pacotes de novas funcionalidades retrocompatíveis (novos temas, idiomas, melhorias no editor/exportador — os números continuam após `1.9.0` para `1.10.0`, etc.).
- **`MAJOR` (`x.0.0`)**: Mudanças que quebrem compatibilidade com `.lino.json` ou com o contrato `ThemeManifest` / `ThemeRenderProps`.
- **Checklist de release** (em `release/vX.Y.Z` criada a partir de `develop`):
  1. Atualize `"version"` em `package.json` e sincronize `package-lock.json` (`npm install --package-lock-only`).
  2. Mova os itens de `## [Unreleased]` no `CHANGELOG.md` para `## [X.Y.Z] - AAAA-MM-DD`.
  3. Execute `npm audit`, `npm run typecheck`, `npm test -- --run` e `npm run build`.
  4. Faça merge `--no-ff` para `main`, crie a tag anotada `vX.Y.Z` e faça merge `--no-ff` de volta em `develop`.

---

## 5. Guias Relacionados

- [Guia de Criação de Temas](THEMES.md)
- [Guia Multi-Idioma](I18N.md)
- [Visão Geral da Arquitetura](ARCHITECTURE.md)
- [Changelog](../../CHANGELOG.md)
- [Política de Segurança](../../SECURITY.md)
