<div align="center">
  <img src="public/favicon.svg" alt="Lino Logo" width="56" />
  <h1>lino</h1>
  <p><strong>Gerador de currículos open-source modular com temas extensíveis por arquivos, importação local de PDF/OCR e suporte multi-idioma.</strong></p>

  <p>
    <a href="https://github.com/emersonart/Lino/stargazers">
      <img src="https://img.shields.io/github/stars/emersonart/Lino?style=flat-square&color=D9381E&labelColor=0F1115" alt="GitHub Stars" />
    </a>
    <a href="https://github.com/emersonart/Lino/network/members">
      <img src="https://img.shields.io/github/forks/emersonart/Lino?style=flat-square&color=525866&labelColor=0F1115" alt="GitHub Forks" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-0F1115?style=flat-square" alt="Licença MIT" />
    </a>
    <a href="docs/pt-BR/CONTRIBUTING.md">
      <img src="https://img.shields.io/badge/PRs-welcome-0F1115?style=flat-square" alt="PRs Bem-vindos" />
    </a>
  </p>

  <p>
    <a href="#funcionalidades">Funcionalidades</a> ·
    <a href="#temas-nativos">Temas</a> ·
    <a href="#início-rápido">Início Rápido</a> ·
    <a href="docs/pt-BR/THEMES.md">Criar um Tema</a> ·
    <a href="docs/pt-BR/CONTRIBUTING.md">Contribuir</a>
  </p>

  <p>
    <a href="README.md">English</a> ·
    <strong>Português (BR)</strong> ·
    <a href="README.es.md">Español</a>
  </p>
</div>

---

![Área de Trabalho Desktop do Lino](docs/assets/workspace-desktop.png)

## Visão Geral

O **Lino** é um editor de currículos local-first e focado em privacidade, projetado para oferecer clareza e agilidade. Edite seções modulares à esquerda, visualize a folha calibrada em **A4** ou **Carta (US Letter)** em tempo real à direita, importe currículos existentes via **PDF, imagens escaneadas (OCR) ou texto puro** e baixe PDFs multipágina calibrados diretamente do navegador.

Todos os dados permanecem no seu dispositivo — sem contas, sem rastreamento e sem envio para servidores.

---

## Funcionalidades

- **Editor Modular com Arrastar e Soltar**: Reordene seções nativas (`Contato e Links`, `Resumo`, `Experiência`, `Projetos`, `Habilidades`, `Formação Acadêmica`, `Cursos e Certificações`, `Idiomas`, `Informações Adicionais`), alterne visibilidade, personalize títulos ou crie **seções personalizadas** ilimitadas.
- **Experiência Mobile Completa**: Navegação segmentada (`Editor`, `Visualizar`, `Temas`) e controles confortáveis para editar e revisar currículos no celular ou tablet.
- **Motor de Temas Baseado em Arquivos**: Adicione uma pasta em `src/themes/` e o Lino descobre o tema automaticamente — personalize cores (incluindo `colorSlots` por tema), tamanho de texto, densidade de espaçamento, formato de papel, numeração de seções e foto de perfil opcional.
- **Importação Local de PDF, OCR de Imagem e Texto**: Leia PDFs com texto embutido, PDFs escaneados/imagens (`PNG`, `JPG`, `WebP`) via OCR local no navegador ou cole texto puro para preencher as seções seletivamente.
- **Interface e Conteúdo Multi-Idioma**: Alterne o idioma da interface (`EN`, `PT-BR`, `ES`) de forma independente do idioma dos títulos do currículo e formatos de data (`AAAA`, `MM/AAAA`, `DD.MM.AAAA`).
- **Projetos Portáteis e Exportação Direta em PDF**: Salve e reabra arquivos `.lino.json`, use desfazer/refazer (até 40 passos) e baixe PDFs multipágina com proteção automática contra cortes de página e margens ajustadas pela densidade (além de fallback para impressão nativa).

---

## Capturas de Tela

### Seletor de Temas e Customizador de Layout
Alterne entre temas estruturalmente distintos e ajuste papel, espaçamento, cores do tema, tamanho do texto, numeração de seções e foto de perfil opcional.

![Temas e Customizador](docs/assets/themes-showcase.png)

### Importação de PDF, OCR de Imagem e Texto
Extraia contato, experiência, formação, habilidades e idiomas localmente no seu dispositivo e escolha exatamente o que mesclar ou substituir.

![Modal de Importação PDF e OCR](docs/assets/import-modal.png)

### Espaço de Trabalho Mobile
Edição completa, pré-visualização da folha e troca de temas adaptadas para telas estreitas.

<div align="center">
  <img src="docs/assets/workspace-mobile.png" alt="Lino no Mobile" width="340" />
</div>

---

## Temas Nativos

| Tema | Estilo de Layout | Foto | Descrição |
| :--- | :--- | :---: | :--- |
| **Swiss Grid** | Trilho tipográfico em 2 colunas | Opcional | Cabeçalho assimétrico com linhas estruturais `1px` e índices numerados. |
| **Atlas Sidebar** | Barra lateral + coluna principal | Opcional | Barra lateral personalizável (padrão `#161920`) para contato, habilidades, cursos e idiomas com contraste automático. |
| **Editorial Classic** | Coluna única serifada | Opcional | Cabeçalho centralizado em `Newsreader` com ritmo editorial clássico para currículos executivos e acadêmicos. |
| **Rams Mono** | Grade técnica | Opcional | Cabeçalho tabular com metadados monoespaçados e divisórias industriais. |

Quer contribuir com um novo tema? Leia o **[Guia de Criação de Temas](docs/pt-BR/THEMES.md)**.

---

## Início Rápido

### Pré-requisitos
- Node.js `>= 22.13` (recomendado Node 24 LTS)
- npm `>= 10`

### Instalação e Execução (Sem Docker)

```bash
git clone https://github.com/emersonart/Lino.git
cd Lino
npm install
npm run dev
```

Para publicar em servidor sem Docker, gere os arquivos estáticos com `npm run build` e sirva a pasta `dist/` com qualquer servidor web (Nginx, Caddy, Cloudflare Pages, Vercel, Netlify).

### Opcional: Deploy com Docker

O Lino inclui um container Nginx multi-stage, não-root, somente-leitura, com cabeçalhos de segurança configurados e endpoint `/healthz`:

```bash
docker compose up -d --build
```

Acesse em `http://localhost:8080` (ou personalize a porta com `LINO_PORT=3000 docker compose up -d`). Ao expor na internet, utilize um proxy reverso com HTTPS/TLS (Caddy, Traefik ou Nginx).

### Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor local de desenvolvimento |
| `npm run build` | Verifica tipos e gera o bundle de produção em `dist/` |
| `npm run preview` | Visualiza localmente o build de produção |
| `npm run typecheck` | Executa verificação estrita do TypeScript (`tsc --noEmit`) |
| `npm test -- --run` | Executa a suíte de testes unitários com Vitest |

---

## Documentação

- **[Guia de Criação de Temas](docs/pt-BR/THEMES.md)** ([EN](docs/THEMES.md) · [ES](docs/es/THEMES.md)) — Estrutura de pastas, `manifest.json`, `colorSlots`, contrato de layout, fotos e regras de impressão.
- **[Visão Geral da Arquitetura](docs/pt-BR/ARCHITECTURE.md)** ([EN](docs/ARCHITECTURE.md) · [ES](docs/es/ARCHITECTURE.md)) — Modelo de dados, autodescoberta, pipeline PDF/OCR e motor de exportação em PDF.
- **[Guia Multi-Idioma (i18n)](docs/pt-BR/I18N.md)** ([EN](docs/I18N.md) · [ES](docs/es/I18N.md)) — Como adicionar novos idiomas à interface e ao currículo.
- **[Como Contribuir, Abrir PR e Regras de Código](docs/pt-BR/CONTRIBUTING.md)** ([EN](CONTRIBUTING.md) · [ES](docs/es/CONTRIBUTING.md)) — Modelo Git Flow, passo a passo para Pull Requests e padrões de código.
- **[Changelog](CHANGELOG.md)** · **[Código de Conduta](CODE_OF_CONDUCT.md)** · **[Política de Segurança](SECURITY.md)**

---

## Autor

Criado e mantido por **Emerson Dantas** ([@emersonart](https://github.com/emersonart)).

---

## Licença

Distribuído sob a [Licença MIT](LICENSE).
