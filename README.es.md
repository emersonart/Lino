<div align="center">
  <img src="public/favicon.svg" alt="Lino Logo" width="56" />
  <h1>lino</h1>
  <p><strong>Generador de currículums open-source modular con temas extensibles por archivos, importación local de PDF/OCR y soporte multilenguaje.</strong></p>

  <p>
    <a href="https://github.com/emersonart/Lino/stargazers">
      <img src="https://img.shields.io/github/stars/emersonart/Lino?style=flat-square&color=D9381E&labelColor=0F1115" alt="GitHub Stars" />
    </a>
    <a href="https://github.com/emersonart/Lino/network/members">
      <img src="https://img.shields.io/github/forks/emersonart/Lino?style=flat-square&color=525866&labelColor=0F1115" alt="GitHub Forks" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-0F1115?style=flat-square" alt="Licencia MIT" />
    </a>
    <a href="docs/es/CONTRIBUTING.md">
      <img src="https://img.shields.io/badge/PRs-welcome-0F1115?style=flat-square" alt="PRs Bienvenidos" />
    </a>
  </p>

  <p>
    <a href="#características">Características</a> ·
    <a href="#temas-integrados">Temas</a> ·
    <a href="#inicio-rápido">Inicio Rápido</a> ·
    <a href="docs/es/THEMES.md">Crear un Tema</a> ·
    <a href="docs/es/CONTRIBUTING.md">Contribuir</a>
  </p>

  <p>
    <a href="README.md">English</a> ·
    <a href="README.pt-BR.md">Português (BR)</a> ·
    <strong>Español</strong>
  </p>
</div>

---

![Espacio de Trabajo Desktop de Lino](docs/assets/workspace-desktop.png)

## Descripción General

**Lino** es un editor de currículums local-first centrado en la privacidad, diseñado para ofrecer claridad y rapidez. Edita secciones modulares a la izquierda, previsualiza la hoja calibrada en **A4** o **Carta (US Letter)** en tiempo real a la derecha, importa currículums desde **PDF, imágenes escaneadas (OCR) o texto plano** y descarga archivos PDF multipágina calibrados directamente desde el navegador.

Todos los datos permanecen en tu dispositivo — sin cuentas, sin rastreo y sin envíos a servidores.

---

## Características

- **Editor Modular con Arrastrar y Soltar**: Reordena secciones integradas (`Contacto y Enlaces`, `Resumen`, `Experiencia`, `Proyectos`, `Habilidades`, `Educación`, `Cursos y Certificaciones`, `Idiomas`, `Información Adicional`), cambia su visibilidad, personaliza títulos o crea **secciones personalizadas** ilimitadas.
- **Espacio de Trabajo Móvil Completo**: Navegación segmentada (`Editor`, `Vista Previa`, `Temas`) y controles cómodos para editar y revisar currículums en teléfono o tableta.
- **Motor de Temas Basado en Archivos**: Agrega una carpeta en `src/themes/` y Lino descubre el tema automáticamente — personaliza colores (incluidos `colorSlots` por tema), tamaño de texto, densidad de espaciado, formato de papel, numeración de secciones y foto de perfil opcional.
- **Importación Local de PDF, OCR de Imagen y Texto**: Lee PDFs con texto integrado, PDFs escaneados/imágenes (`PNG`, `JPG`, `WebP`) mediante OCR local en el navegador o pega texto sin formato para rellenar secciones selectivamente.
- **Interfaz y Contenido Multilenguaje**: Cambia el idioma de la interfaz (`EN`, `PT-BR`, `ES`) de forma independiente al idioma de los títulos del currículum y formatos de fecha (`AAAA`, `MM/AAAA`, `DD.MM.AAAA`).
- **Proyectos Portátiles y Exportación Directa en PDF**: Guarda y vuelve a abrir archivos `.lino.json`, usa deshacer/rehacer (hasta 40 pasos) y descarga PDFs multipágina con protección contra cortes de página y márgenes ajustados por densidad (más alternativa de impresión nativa).

---

## Capturas de Pantalla

### Selector de Temas y Personalizador de Diseño
Alterna entre temas estructuralmente distintos y ajusta tamaño de papel, espaciado, colores del tema, escala de texto, numeración y foto de perfil opcional.

![Temas y Personalizador](docs/assets/themes-showcase.png)

### Importación de PDF, OCR de Imagen y Texto
Extrae contacto, experiencia, educación, habilidades e idiomas localmente en tu dispositivo y elige qué bloques combinar o reemplazar.

![Modal de Importación PDF y OCR](docs/assets/import-modal.png)

### Espacio de Trabajo Móvil
Edición completa, vista previa de hoja y selección de temas adaptadas para pantallas estrechas.

<div align="center">
  <img src="docs/assets/workspace-mobile.png" alt="Lino en Móvil" width="340" />
</div>

---

## Temas Integrados

| Tema | Estilo de Diseño | Foto | Descripción |
| :--- | :--- | :---: | :--- |
| **Swiss Grid** | Carril tipográfico en 2 columnas | Opcional | Encabezado asimétrico con líneas estructurales `1px` e índices numerados. |
| **Atlas Sidebar** | Barra lateral + columna principal | Opcional | Barra lateral personalizable (por defecto `#161920`) para contacto, habilidades, cursos e idiomas con contraste automático. |
| **Editorial Classic** | Columna única con serifa | Opcional | Encabezado centrado en `Newsreader` con ritmo editorial clásico para currículums ejecutivos y académicos. |
| **Rams Mono** | Cuadrícula técnica | Opcional | Encabezado tabular con metadatos monoespaciados y divisores industriales. |

¿Quieres contribuir con un nuevo tema? Lee la **[Guía de Creación de Temas](docs/es/THEMES.md)**.

---

## Inicio Rápido

### Requisitos Previos
- Node.js `>= 22.13` (se recomienda Node 24 LTS)
- npm `>= 10`

### Instalación y Ejecución (Sin Docker)

```bash
git clone https://github.com/emersonart/Lino.git
cd Lino
npm install
npm run dev
```

Para publicar en servidor sin Docker, genera los archivos estáticos con `npm run build` y sirve la carpeta `dist/` con cualquier servidor web (Nginx, Caddy, Cloudflare Pages, Vercel, Netlify).

### Opcional: Despliegue con Docker

Lino incluye un contenedor Nginx multi-stage, sin privilegios root, en modo solo lectura, con cabeceras de seguridad y endpoint `/healthz`:

```bash
docker compose up -d --build
```

Accede en `http://localhost:8080` (puedes cambiar el puerto con `LINO_PORT=3000 docker compose up -d`). Al publicarlo en internet, colócalo detrás de un proxy inverso con HTTPS/TLS (Caddy, Traefik o Nginx).

### Scripts Disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor local de desarrollo |
| `npm run build` | Verifica tipos y genera el bundle de producción en `dist/` |
| `npm run preview` | Previsualiza localmente el build de producción |
| `npm run typecheck` | Ejecuta verificación estricta de TypeScript (`tsc --noEmit`) |
| `npm test -- --run` | Ejecuta la suite de pruebas unitarias con Vitest |

---

## Documentación

- **[Guía de Creación de Temas](docs/es/THEMES.md)** ([EN](docs/THEMES.md) · [PT-BR](docs/pt-BR/THEMES.md)) — Estructura de carpetas, `manifest.json`, `colorSlots`, contrato de diseño, fotos y reglas de impresión.
- **[Descripción de la Arquitectura](docs/es/ARCHITECTURE.md)** ([EN](docs/ARCHITECTURE.md) · [PT-BR](docs/pt-BR/ARCHITECTURE.md)) — Modelo de datos, autodescubrimiento, pipeline PDF/OCR y motor de exportación PDF.
- **[Guía Multilenguaje (i18n)](docs/es/I18N.md)** ([EN](docs/I18N.md) · [PT-BR](docs/pt-BR/I18N.md)) — Cómo añadir nuevos idiomas a la interfaz y al currículum.
- **[Cómo Contribuir, Abrir PR y Reglas de Código](docs/es/CONTRIBUTING.md)** ([EN](CONTRIBUTING.md) · [PT-BR](docs/pt-BR/CONTRIBUTING.md)) — Modelo Git Flow, guía paso a paso de Pull Requests y estándares de código.
- **[Changelog](CHANGELOG.md)** · **[Código de Conducta](CODE_OF_CONDUCT.md)** · **[Política de Seguridad](SECURITY.md)**

---

## Autor

Creado y mantenido por **Emerson Dantas** ([@emersonart](https://github.com/emersonart)).

---

## Licencia

Distribuido bajo la [Licencia MIT](LICENSE).
