[English](../THEMES.md) · **Português (BR)** · [Español](../es/THEMES.md)

# Criando Temas para o Lino

O Lino utiliza uma **arquitetura de temas baseada em arquivos e autodescoberta**. Qualquer pasta de tema válida colocada dentro de `src/themes/` é descoberta automaticamente, exibida no seletor de temas e incluída nos testes — sem precisar editar nenhum arquivo central de registro.

---

## 1. Início Rápido

Crie um novo diretório dentro de `src/themes/` usando um identificador em `kebab-case` (por exemplo `src/themes/nordic-minimal/`):

```text
src/themes/
└── nordic-minimal/
    ├── manifest.json       # Metadados do tema e valores padrão de customização
    ├── ThemeLayout.tsx     # Componente React que renderiza a folha do currículo
    └── index.ts            # Ponto de entrada exportando defineTheme(...)
```

Pronto! Ao rodar `npm run dev`, o tema já aparece automaticamente no painel **Temas e Layout**.

---

## 2. Especificação do `manifest.json`

```json
{
  "id": "nordic-minimal",
  "name": "Nordic Minimal",
  "description": "Layout limpo em coluna única com espaçamento generoso e divisórias sutis.",
  "author": "Seu Nome",
  "version": "1.0.0",
  "tags": ["minimal", "single-column", "clean"],
  "layoutType": "single-column",
  "supportsPhoto": true,
  "defaultPhotoShape": "rounded",
  "defaultAccent": "#0F1115",
  "defaultDensity": "standard",
  "defaultShowSectionNumbers": false,
  "accentPresets": [
    { "label": "Tinta", "value": "#0F1115" },
    { "label": "Vermelho Revisor", "value": "#D9381E" }
  ],
  "colorSlots": [
    {
      "key": "headerBg",
      "label": "Header background",
      "labels": {
        "en": "Header background",
        "pt-BR": "Fundo do cabeçalho",
        "es": "Fondo del encabezado"
      },
      "defaultValue": "#FFFFFF",
      "presets": [
        { "label": "Branco", "value": "#FFFFFF" },
        { "label": "Cinza Técnico", "value": "#F2F3F5" }
      ]
    }
  ]
}
```

### Referência dos Campos

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `string` | Identificador único igual ao nome da pasta (`kebab-case`). |
| `name` | `string` | Nome exibido no seletor de temas e na barra de visualização. |
| `description` | `string` | Resumo curto (1 frase) descrevendo o estilo visual. |
| `author` | `string` | Nome do autor ou `@handle` do GitHub. |
| `version` | `string` | Versão semântica (`"1.0.0"`). |
| `tags` | `string[]` | Etiquetas descritivas (`["sidebar", "modern"]`). |
| `layoutType` | `'two-column-rail' \| 'sidebar' \| 'single-column' \| 'technical-grid'` | Define a miniatura esquemática exibida no painel de temas. |
| `supportsPhoto` | `boolean` | Defina como `true` se o tema comportar foto de perfil opcional. |
| `defaultPhotoShape` | `'square' \| 'rounded' \| 'circle'` | Formato padrão da foto quando ativada. |
| `defaultAccent` | `string` | Cor hexadecimal padrão aplicada ao selecionar o tema. |
| `defaultDensity` | `'compact' \| 'standard' \| 'comfortable'` | Densidade padrão de espaçamento. |
| `defaultShowSectionNumbers` | `boolean` | Define se os índices (`01`, `02`) iniciam visíveis. |
| `accentPresets` | `Array<{ label: string; value: string }>` | Paleta sugerida no customizador. |
| `colorSlots` *(opcional)* | `ThemeColorSlot[]` | Controles extras de cor declarados pelo tema (ex.: fundo da barra lateral, linhas estruturais) renderizados automaticamente no painel de temas. |

---

## 3. Ponto de Entrada (`index.ts`)

```ts
import manifest from './manifest.json';
import { NordicMinimalLayout } from './ThemeLayout';
import { defineTheme, type ThemeManifest } from '../types';

export default defineTheme({
  manifest: manifest as ThemeManifest,
  Component: NordicMinimalLayout,
});
```

---

## 4. Contrato do `ThemeLayout.tsx`

Seu componente recebe `ThemeRenderProps`:

```ts
export interface ThemeRenderProps {
  resume: ResumeDocument;
  customization: ThemeCustomization;
  getHeading: (sectionId: SectionId) => string;
  formatRange: (start?: string, end?: string, current?: boolean) => string;
  visibleSections: SectionId[];
}
```

### Regras Obrigatórias

1. **Renderize a partir de `visibleSections` na ordem recebida**  
   Use `getRenderableBodySections(resume, visibleSections)` de `../shared` para respeitar a ordem arrastada pelo usuário e omitir seções ocultas ou vazias.

2. **Suporte a `customSections`**  
   Sempre trate `isCustomSectionId(sectionId)` buscando a seção correspondente em `resume.customSections`.

3. **Use `getHeading(sectionId)` e `formatRange(...)`**  
   Nunca escreva títulos fixos (`"Experiência"`, `"Formação"`) ou `"Atual"` diretamente no layout.

4. **Torne a foto de perfil opcional e elegante**  
   Use `hasRenderablePhoto(resume, customization)` e `getPhotoBorderRadius(customization.photoShape)` de `../shared`. Quando não houver foto ou estiver desativada, o layout não deve deixar espaços vazios ou caixas quebradas.

5. **Aplique customizações e contraste seguro**  
   - `customization.accentColor` via `style` inline.
   - `resolveThemeColor(manifest, customization, slotKey, defaultValue)` e `isLightColor(color)` de `../shared` para adaptar textos/bordas quando o usuário escolher cores claras ou escuras nos `colorSlots`.
   - `getDensityMetrics(customization.density)` e `getFontScaleFactor(customization.fontScale)`.
   - `customization.showSectionNumbers` para exibir/ocultar os índices.

6. **Segurança para Impressão e PDF**  
   - Adicione `data-print-avoid-break` em cada item de experiência, projeto, formação e seção customizada para evitar cortes no meio do bloco durante a paginação do PDF.
   - Evite `overflow: hidden` vertical ou alturas fixas de viewport (`100vh`).

---

## 5. Checklist de Verificação

1. `npm run typecheck` passa com 0 erros.
2. `npm test -- --run` — `src/__tests__/themeRegistry.test.ts` testa automaticamente o novo tema **com e sem foto**.
3. Teste a exportação **Exportar PDF** com conteúdo longo (2+ páginas) em **A4** e **Carta**.
