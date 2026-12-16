[English](../ARCHITECTURE.md) · **Português (BR)** · [Español](../es/ARCHITECTURE.md)

# Arquitetura do Lino

O Lino é um gerador de currículos modular, client-first e funcional offline, construído com **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4** e **Zustand**. Toda edição, leitura de arquivos, OCR e exportação de PDF ocorre localmente no navegador, sem dependências de servidor.

---

## Estrutura de Diretórios

```text
src/
├── core/
│   ├── config/         # Metadados públicos do projeto e autor
│   ├── data/           # Configurações padrão e currículos de exemplo fictícios
│   ├── export/         # Motor direto de exportação em PDF com paginação inteligente
│   ├── hooks/          # Hook com cache de estatísticas do GitHub
│   ├── parser/         # Extratores locais de PDF/imagem/texto e parser multi-idioma
│   ├── store/          # Store Zustand com localStorage e histórico Undo/Redo
│   ├── types/          # Esquema versionado ResumeDocument e ThemeCustomization
│   └── utils/          # Formatação de intervalos de data e geração de IDs
├── i18n/
│   ├── locales/        # Dicionários JSON autodescobertos (en, pt-BR, es)
│   ├── registry.ts     # Carregador import.meta.glob e helpers de tradução
│   └── useTranslation.ts
├── themes/
│   ├── swiss-grid/     # Tema nativo: trilho tipográfico em 2 colunas
│   ├── atlas-sidebar/  # Tema nativo: barra lateral customizável + coluna principal
│   ├── editorial-classic/ # Tema nativo: coluna única serifada
│   ├── rams-mono/      # Tema nativo: ficha técnica em grade
│   ├── registry.ts     # Autodescoberta de temas via import.meta.glob
│   ├── shared.ts       # Dimensões de papel, densidade, escala, contraste e foto
│   └── types.ts        # Contratos ThemeManifest, ThemeColorSlot e ThemeRenderProps
├── components/
│   ├── about/          # Modal Sobre o Lino (autor, estrelas, repositório, licença)
│   ├── editor/         # Acordeões modulares e formulários por seção
│   ├── import/         # Modal de importação (PDF/Imagem/TXT/JSON e colar texto)
│   ├── preview/        # Mesa de visualização A4/Carta com zoom e Ajuste
│   ├── settings/       # Idioma da interface, idioma do currículo, datas e títulos
│   ├── themes/         # Painel de seleção de temas e customizador dinâmico
│   ├── BrandLogo.tsx
│   └── TopBar.tsx
├── styles/
│   ├── tokens.css      # Tokens Swiss Industrial e tema Tailwind v4
│   └── print.css       # Regras @media print com margens dinâmicas e proteção de órfãos
└── __tests__/          # Testes unitários com Vitest + Testing Library
```

---

## Principais Decisões de Arquitetura

### 1. Modelo Versionado (`ResumeDocument`)
- Definido em `src/core/types/resume.ts` com `version: 1` para portabilidade via `.lino.json`.
- Ordem de seções (`sectionOrder`), visibilidade (`sectionVisibility`), títulos sobrescritos (`headingOverrides`) e `customSections` permitem que qualquer tema renderize estruturas personalizadas de forma uniforme.
- Pilha Undo/Redo de até 40 passos integrada na store.

### 2. Autodescoberta Baseada em Arquivos (Temas e Idiomas)
- **Temas** (`src/themes/registry.ts`): `import.meta.glob('./*/index.ts', { eager: true })`.
- **Idiomas** (`src/i18n/registry.ts`): `import.meta.glob('./locales/*.json', { eager: true })`.
- O idioma da interface (`uiLocale`) é independente do idioma das seções do currículo (`resume.locale`).

### 3. Pipeline Local de PDF, OCR e Texto Puro
- **PDFs com texto**: processados localmente via `pdfjs-dist` usando worker empacotado pelo Vite.
- **PDFs escaneados e imagens**: quando um PDF tem pouco ou nenhum texto embutido (`< 40` caracteres/página), as páginas são renderizadas em `<canvas>` e processadas com `tesseract.js`. Imagens (`PNG`, `JPG`, `WebP`) vão direto para o OCR local.
- **Parser heurístico multi-idioma** (`src/core/parser/resumeParser.ts`): reconhece títulos em inglês, português e espanhol e permite aplicar blocos seletivamente (mesclar ou substituir).

### 4. Exportação Direta em PDF e Fallback de Impressão
- **Exportação direta (`src/core/export/pdfExporter.ts`)**: clona `[data-print-sheet]` em um contêiner fora da tela sem escala (`794×1123 px` para A4 ou `816×1056 px` para Carta), aplica margens superior/inferior conforme a densidade (`compact`, `standard`, `comfortable`), desloca blocos `[data-print-avoid-break]` e títulos próximos da borda para a página seguinte e gera o arquivo `.pdf` em `2×` com `html-to-image` + `jsPDF`.
- **Impressão do navegador (`src/styles/print.css`)**: acessível via **Arquivo → Imprimir**, utilizando `@page` dinâmico com margens verticais por densidade e proteção `break-after: avoid` em títulos.
