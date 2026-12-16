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
  themeColors: {},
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
    fullName: 'John Doe',
    headline: 'Senior Software Engineer & Product Designer',
    email: 'john.doe@example.com',
    phone: '+1 (555) 010-2030',
    location: 'Metropolis, Exampleland',
    photo: null,
    links: [
      { id: 'lnk_1', label: 'GitHub', url: 'github.com/johndoe-example' },
      { id: 'lnk_2', label: 'LinkedIn', url: 'linkedin.com/in/johndoe-example' },
      { id: 'lnk_3', label: 'Website', url: 'johndoe.example.com' },
    ],
  },
  sections: {
    summary: {
      text: 'Systems-minded engineer and product designer with 8+ years building modular web applications, accessible component libraries, and high-contrast interfaces.',
    },
    experience: [
      {
        id: 'exp_1',
        role: 'Lead Design Technologist',
        organization: 'Acme Digital Labs',
        location: 'Metropolis',
        startDate: '2022',
        endDate: '',
        current: true,
        highlights: [
          'Architected a unified design system and web platform serving enterprise product teams.',
          'Reduced core bundle footprint by 44% and authored accessibility guidelines across squads.',
        ],
      },
      {
        id: 'exp_2',
        role: 'Senior UI Engineer',
        organization: 'Northstar Example Co.',
        location: 'Gotham',
        startDate: '2019',
        endDate: '2022',
        current: false,
        highlights: [
          'Built a multi-format print-ready document renderer with A4 and US Letter calibration.',
          'Led migration to a shared token architecture used across internal web applications.',
        ],
      },
    ],
    projects: [
      {
        id: 'prj_1',
        name: 'GridKit Example',
        role: 'Creator & Maintainer',
        url: 'github.com/johndoe-example/gridkit',
        period: '2023 — Present',
        description: 'Zero-dependency CSS layout engine for editorial publications and technical manuals.',
        highlights: ['Modular grid primitives', 'Adopted across open-source documentation templates'],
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
        category: 'Tooling & Testing',
        items: ['Print CSS', 'SVG Typography', 'Vite', 'Automated Testing'],
      },
    ],
    education: [
      {
        id: 'edu_1',
        degree: 'B.Sc. Computer Science',
        institution: 'Example Institute of Technology',
        location: 'Metropolis',
        startDate: '2015',
        endDate: '2019',
        notes: 'Senior thesis on algorithmic grid composition for responsive screens.',
      },
    ],
    courses: [
      {
        id: 'crs_1',
        title: 'Design Systems Foundations',
        issuer: 'Example Design Academy',
        date: '2021',
        url: '',
      },
    ],
    languages: [
      { id: 'lng_1', name: 'English', proficiency: 'Native' },
      { id: 'lng_2', name: 'Spanish', proficiency: 'Professional (C1)' },
    ],
    additional: {
      text: '',
      items: ['Open-source maintainer and technical writer', 'Conference speaker on web accessibility'],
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
    fullName: 'Fulano de Tal',
    headline: 'Engenheiro de Software Sênior & Arquitetura Web',
    email: 'fulano.tal@example.com',
    phone: '+55 11 90000-0000',
    location: 'Cidade Exemplo, Brasil',
    photo: null,
    links: [
      { id: 'lnk_1', label: 'GitHub', url: 'github.com/fulano-example' },
      { id: 'lnk_2', label: 'LinkedIn', url: 'linkedin.com/in/fulano-example' },
      { id: 'lnk_3', label: 'Portfólio', url: 'fulano.example.com' },
    ],
  },
  sections: {
    summary: {
      text: 'Engenheiro de software com experiência projetando aplicações web escaláveis, design systems acessíveis e ferramentas de produtividade com foco em desempenho e clareza.',
    },
    experience: [
      {
        id: 'exp_1',
        role: 'Engenheiro de Software Sênior',
        organization: 'Empresa Exemplo Ltda.',
        location: 'Cidade Exemplo',
        startDate: '2022-03',
        endDate: '',
        current: true,
        highlights: [
          'Liderou a arquitetura do editor modular utilizado por equipes multidisciplinares.',
          'Reduziu o tempo de carregamento inicial por meio de divisão de pacotes e cache local.',
        ],
      },
      {
        id: 'exp_2',
        role: 'Desenvolvedor Full-Stack Pleno',
        organization: 'Acme Brasil Tecnologia',
        location: 'Cidade Exemplo',
        startDate: '2019-06',
        endDate: '2022-02',
        current: false,
        highlights: [
          'Desenvolveu APIs REST e interfaces React/TypeScript para plataformas corporativas.',
          'Implementou suíte de testes automatizados elevando a confiabilidade das entregas.',
        ],
      },
    ],
    projects: [
      {
        id: 'prj_1',
        name: 'Modelo Aberto',
        role: 'Autor',
        url: 'github.com/fulano-example/modelo-aberto',
        period: '2024 — Atual',
        description: 'Biblioteca de exemplo para composição tipográfica e geração de documentos em PDF.',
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
        institution: 'Universidade Exemplo',
        location: 'Cidade Exemplo',
        startDate: '2015',
        endDate: '2019',
        notes: 'Projeto de conclusão em interfaces adaptativas e processamento de documentos.',
      },
    ],
    courses: [
      {
        id: 'crs_1',
        title: 'Arquitetura de Design Systems',
        issuer: 'Instituto Exemplo de Tecnologia',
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
      items: ['Contribuidor em projetos open-source'],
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
    fullName: 'Juan Pérez',
    headline: 'Diseñador de Producto & Arquitectura Front-End',
    email: 'juan.perez@example.com',
    phone: '+34 600 000 000',
    location: 'Ciudad Ejemplo, País',
    photo: null,
    links: [
      { id: 'lnk_1', label: 'GitHub', url: 'github.com/juanperez-example' },
      { id: 'lnk_2', label: 'LinkedIn', url: 'linkedin.com/in/juanperez-example' },
    ],
  },
  sections: {
    summary: {
      text: 'Especialista en sistemas de diseño e interfaces web accesibles conectando diseño editorial, tipografía funcional y código mantenible.',
    },
    experience: [
      {
        id: 'exp_1',
        role: 'Lead Design Engineer',
        organization: 'Acme Estudio Digital',
        location: 'Ciudad Ejemplo',
        startDate: '2021-09',
        endDate: '',
        current: true,
        highlights: [
          'Diseñó e implementó el sistema de componentes compartido entre equipos de producto.',
          'Optimizó flujos de exportación documental y accesibilidad web.',
        ],
      },
    ],
    projects: [
      {
        id: 'prj_1',
        name: 'Folio Ejemplo',
        role: 'Mantenedor',
        url: 'github.com/juanperez-example/folio-ejemplo',
        period: '2023 — Presente',
        description: 'Plantillas de documentación técnica modulares.',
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
        institution: 'Universidad Ejemplo',
        location: 'Ciudad Ejemplo',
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
