import {
  DEFAULT_SECTION_ORDER,
  type ResumeDocument,
  type SectionId,
  type ThemeCustomization,
} from '../types/resume';
import { createId } from '../utils/id';

export function createDefaultVisibility(): Record<SectionId, boolean> {
  return {
    contact: true,
    summary: true,
    experience: true,
    projects: true,
    skills: true,
    education: true,
    courses: true,
    languages: true,
    additional: false,
  };
}

export const DEFAULT_CUSTOMIZATION: ThemeCustomization = {
  themeId: 'swiss-grid',
  paperSize: 'a4',
  density: 'standard',
  accentColor: '#D9381E',
  fontScale: 'md',
  showSectionNumbers: true,
  showPhoto: true,
  photoShape: 'square',
};

export function createBlankResume(locale = 'en'): ResumeDocument {
  return {
    version: 1,
    id: createId('res'),
    updatedAt: new Date().toISOString(),
    locale,
    dateFormat: 'yyyy',
    contact: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      photo: null,
      links: [],
    },
    sections: {
      summary: { text: '' },
      experience: [],
      projects: [],
      skills: [],
      education: [],
      courses: [],
      languages: [],
      additional: { text: '', items: [] },
    },
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    sectionVisibility: createDefaultVisibility(),
    headingOverrides: {},
    customSections: [],
  };
}

const SAMPLE_EN: ResumeDocument = {
  version: 1,
  id: 'sample-en',
  updatedAt: '2026-03-01T10:00:00.000Z',
  locale: 'en',
  dateFormat: 'yyyy',
  contact: {
    fullName: 'Clara Lindqvist',
    headline: 'Staff Systems Designer & Front-End Architect',
    email: 'clara@lindqvist.studio',
    phone: '+41 44 580 22 10',
    location: 'Zürich, Switzerland',
    photo: null,
    links: [
      { id: 'lnk_1', label: 'GitHub', url: 'github.com/clindqvist' },
      { id: 'lnk_2', label: 'LinkedIn', url: 'linkedin.com/in/clindqvist' },
      { id: 'lnk_3', label: 'Website', url: 'lindqvist.studio' },
    ],
  },
  sections: {
    summary: {
      text: 'Systems-minded designer and front-end architect with 8+ years building deterministic typesetting tools, accessible component libraries, and high-contrast developer interfaces.',
    },
    experience: [
      {
        id: 'exp_1',
        role: 'Lead Design Technologist',
        organization: 'Helvetia Type Foundry',
        location: 'Zürich',
        startDate: '2022',
        endDate: '',
        current: true,
        highlights: [
          'Architected a unified WebGL and CSS variable specimen platform serving 140k monthly designers.',
          'Reduced core bundle footprint by 44% and authored strict accessibility guidelines across 6 product squads.',
        ],
      },
      {
        id: 'exp_2',
        role: 'Senior UI Engineer',
        organization: 'Nordic Grid Systems',
        location: 'Stockholm',
        startDate: '2019',
        endDate: '2022',
        current: false,
        highlights: [
          'Built a multi-format print-ready document renderer with sub-millimeter A4 and US Letter calibration.',
          'Led migration to a shared token architecture used by 12 internal web applications.',
        ],
      },
    ],
    projects: [
      {
        id: 'prj_1',
        name: 'Monotype Grid',
        role: 'Creator & Maintainer',
        url: 'github.com/clindqvist/monotype-grid',
        period: '2023 — Present',
        description: 'Zero-dependency CSS layout engine for editorial publications and technical manuals.',
        highlights: ['4.2k stars on GitHub', 'Adopted by 30+ open-source documentation sites'],
      },
    ],
    skills: [
      {
        id: 'skl_1',
        category: 'Frontend & Systems',
        items: ['TypeScript', 'React', 'CSS Grid', 'Design Tokens', 'Accessibility (WCAG AA)'],
      },
      {
        id: 'skl_2',
        category: 'Print & Tooling',
        items: ['Print CSS', 'SVG Typography', 'Vite', 'Automated Visual Testing'],
      },
    ],
    education: [
      {
        id: 'edu_1',
        degree: 'M.Sc. Computer Science & Visual Systems',
        institution: 'ETH Zürich',
        location: 'Zürich',
        startDate: '2015',
        endDate: '2019',
        notes: 'Thesis on algorithmic Swiss grid composition for responsive screens.',
      },
    ],
    courses: [
      {
        id: 'crs_1',
        title: 'Editorial Typography & Micro-Layout',
        issuer: 'Basel School of Design',
        date: '2021',
        url: '',
      },
    ],
    languages: [
      { id: 'lng_1', name: 'English', proficiency: 'Native / Bilingual' },
      { id: 'lng_2', name: 'German', proficiency: 'Professional (C1)' },
      { id: 'lng_3', name: 'Swedish', proficiency: 'Native' },
    ],
    additional: {
      text: '',
      items: ['Speaker at CSS Day Amsterdam (2024)', 'Member of Swiss Typographic Guild'],
    },
  },
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  sectionVisibility: {
    ...createDefaultVisibility(),
    additional: true,
  },
  headingOverrides: {},
  customSections: [],
};

const SAMPLE_PT_BR: ResumeDocument = {
  version: 1,
  id: 'sample-pt-BR',
  updatedAt: '2026-03-01T10:00:00.000Z',
  locale: 'pt-BR',
  dateFormat: 'mm_yyyy',
  contact: {
    fullName: 'Rafael Mendes Oliveira',
    headline: 'Engenheiro de Software Sênior & Arquitetura Web',
    email: 'rafael@mendes.dev',
    phone: '+55 11 98420-1130',
    location: 'São Paulo, Brasil',
    photo: null,
    links: [
      { id: 'lnk_1', label: 'GitHub', url: 'github.com/rafaelmendes' },
      { id: 'lnk_2', label: 'LinkedIn', url: 'linkedin.com/in/rafaelmendes' },
      { id: 'lnk_3', label: 'Portfólio', url: 'mendes.dev' },
    ],
  },
  sections: {
    summary: {
      text: 'Engenheiro de software com 7+ anos de experiência projetando aplicações web escaláveis, design systems acessíveis e ferramentas de produtividade com foco em desempenho e clareza.',
    },
    experience: [
      {
        id: 'exp_1',
        role: 'Engenheiro de Software Sênior',
        organization: 'Ponte Digital',
        location: 'São Paulo',
        startDate: '2022-03',
        endDate: '',
        current: true,
        highlights: [
          'Liderou a arquitetura do editor colaborativo utilizado por mais de 85 mil profissionais no Brasil.',
          'Reduziu o tempo de carregamento inicial em 52% por meio de divisão modular de pacotes e cache local.',
        ],
      },
      {
        id: 'exp_2',
        role: 'Desenvolvedor Full-Stack Pleno',
        organization: 'Estúdio Vereda',
        location: 'Belo Horizonte',
        startDate: '2019-06',
        endDate: '2022-02',
        current: false,
        highlights: [
          'Desenvolveu APIs REST e interfaces React/TypeScript para plataformas financeiras e educacionais.',
          'Implementou suíte de testes automatizados elevando a cobertura crítica de 35% para 88%.',
        ],
      },
    ],
    projects: [
      {
        id: 'prj_1',
        name: 'Tipo Aberto',
        role: 'Autor',
        url: 'github.com/rafaelmendes/tipo-aberto',
        period: '2024 — Atual',
        description: 'Biblioteca open-source para composição tipográfica e geração de documentos em PDF.',
        highlights: ['Documentação bilíngue (PT-BR / EN)', 'Compatível com padrões WCAG AA'],
      },
    ],
    skills: [
      {
        id: 'skl_1',
        category: 'Front-end & UI',
        items: ['TypeScript', 'React', 'Tailwind CSS', 'Acessibilidade', 'Testes Automatizados'],
      },
      {
        id: 'skl_2',
        category: 'Back-end & Infraestrutura',
        items: ['Node.js', 'PostgreSQL', 'Docker', 'CI/CD'],
      },
    ],
    education: [
      {
        id: 'edu_1',
        degree: 'Bacharelado em Ciência da Computação',
        institution: 'Universidade de São Paulo (USP)',
        location: 'São Paulo',
        startDate: '2015',
        endDate: '2019',
        notes: 'Iniciação científica em interfaces adaptativas e processamento de documentos.',
      },
    ],
    courses: [
      {
        id: 'crs_1',
        title: 'Arquitetura de Design Systems',
        issuer: 'Instituto de Tecnologia Aplicada',
        date: '2023',
        url: '',
      },
    ],
    languages: [
      { id: 'lng_1', name: 'Português', proficiency: 'Nativo' },
      { id: 'lng_2', name: 'Inglês', proficiency: 'Fluente (C1)' },
      { id: 'lng_3', name: 'Espanhol', proficiency: 'Intermediário (B1)' },
    ],
    additional: {
      text: '',
      items: ['Palestrante no Front-end Week SP (2024)'],
    },
  },
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  sectionVisibility: {
    ...createDefaultVisibility(),
    additional: true,
  },
  headingOverrides: {},
  customSections: [],
};

const SAMPLE_ES: ResumeDocument = {
  version: 1,
  id: 'sample-es',
  updatedAt: '2026-03-01T10:00:00.000Z',
  locale: 'es',
  dateFormat: 'mm_yyyy',
  contact: {
    fullName: 'Lucía Navarro Vega',
    headline: 'Diseñadora de Producto & Arquitectura Front-End',
    email: 'lucia@navarro.design',
    phone: '+34 612 340 890',
    location: 'Madrid, España',
    photo: null,
    links: [
      { id: 'lnk_1', label: 'GitHub', url: 'github.com/lnavarro' },
      { id: 'lnk_2', label: 'LinkedIn', url: 'linkedin.com/in/lnavarro' },
    ],
  },
  sections: {
    summary: {
      text: 'Especialista en sistemas de diseño e interfaces web accesibles con más de 6 años conectando diseño editorial, tipografía funcional y código mantenible.',
    },
    experience: [
      {
        id: 'exp_1',
        role: 'Lead Design Engineer',
        organization: 'Taller Retícula',
        location: 'Madrid',
        startDate: '2021-09',
        endDate: '',
        current: true,
        highlights: [
          'Diseñó e implementó el sistema de componentes compartido por 5 equipos de producto.',
          'Optimizó flujos de exportación documental reduciendo errores de formato en un 70%.',
        ],
      },
    ],
    projects: [
      {
        id: 'prj_1',
        name: 'Folio Modular',
        role: 'Mantenedora',
        url: 'github.com/lnavarro/folio-modular',
        period: '2023 — Presente',
        description: 'Plantillas de documentación técnica inspiradas en la escuela suiza.',
        highlights: ['Soporte multilenguaje', 'Listo para impresión A4 y Carta'],
      },
    ],
    skills: [
      {
        id: 'skl_1',
        category: 'Diseño y Desarrollo',
        items: ['TypeScript', 'React', 'CSS Grid', 'Sistemas de Diseño', 'Accesibilidad'],
      },
    ],
    education: [
      {
        id: 'edu_1',
        degree: 'Grado en Diseño y Tecnologías Creativas',
        institution: 'Universidad Politécnica de Madrid',
        location: 'Madrid',
        startDate: '2014',
        endDate: '2018',
        notes: '',
      },
    ],
    courses: [],
    languages: [
      { id: 'lng_1', name: 'Español', proficiency: 'Nativo' },
      { id: 'lng_2', name: 'Inglés', proficiency: 'Avanzado (C1)' },
    ],
    additional: { text: '', items: [] },
  },
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  sectionVisibility: createDefaultVisibility(),
  headingOverrides: {},
  customSections: [],
};

export function getSampleResume(locale: string): ResumeDocument {
  const sample =
    locale === 'pt-BR' ? SAMPLE_PT_BR : locale === 'es' ? SAMPLE_ES : SAMPLE_EN;
  return structuredClone(sample);
}
