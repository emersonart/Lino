import { describe, expect, it } from 'vitest';
import { parseResumeText } from '../core/parser/resumeParser';

describe('Multi-Language Resume Text Parser', () => {
  it('parses an English resume into structured contact, summary, experience, skills, and education blocks', () => {
    const sample = `
Jane Doe
Principal Systems Engineer
jane.doe@example.com | +1 555 010 9988 | Metropolis, Exampleland
github.com/janedoe-example

Summary
Systems engineer focused on deterministic compilers and web tooling.

Experience
Staff Engineer @ Acme Systems (2021 - Present)
- Built distributed build caching across 18 engineering teams.
- Reduced CI feedback time from 24m to 4m.

Skills
Frontend: TypeScript, React, CSS Grid
Systems: Rust, WebAssembly

Education
M.Sc. Computer Science — Example University (2015 - 2019)

Languages
English (Native), German (C1)
`;

    const result = parseResumeText(sample, 'pdf', 98);
    const byId = new Map(result.blocks.map((b) => [b.sectionId, b]));

    expect(byId.get('contact')?.payload.contact?.email).toBe('jane.doe@example.com');
    expect(byId.get('contact')?.payload.contact?.fullName).toBe('Jane Doe');
    expect(byId.get('contact')?.payload.contact?.links?.[0]?.label).toBe('GitHub');
    expect(byId.get('summary')?.payload.summary).toContain('deterministic compilers');
    expect(byId.get('experience')?.payload.experience).toHaveLength(1);
    expect(byId.get('experience')?.payload.experience?.[0]?.current).toBe(true);
    expect(byId.get('skills')?.payload.skills).toHaveLength(2);
    expect(byId.get('education')?.payload.education?.[0]?.institution).toContain(
      'Example University',
    );
    expect(byId.get('languages')?.payload.languages).toHaveLength(2);
  });

  it('parses a Portuguese (PT-BR) resume accurately', () => {
    const ptSample = `
Fulano de Tal
Desenvolvedor Full-Stack Sênior
fulano@example.com
Cidade Exemplo, Brasil

Resumo
Desenvolvedor com 6 anos de experiência em TypeScript e Node.js.

Experiência Profissional
Engenheiro de Software @ Empresa Exemplo (03/2020 - Atual)
- Criou plataforma de faturamento com alta disponibilidade.

Formação Acadêmica
Bacharelado em Sistemas de Informação — Universidade Exemplo (2014 - 2018)

Habilidades
Front-end: React, TypeScript, Tailwind CSS
`;

    const result = parseResumeText(ptSample, 'ocr', 92);
    const byId = new Map(result.blocks.map((b) => [b.sectionId, b]));

    expect(byId.get('contact')?.sourceTag).toBe('OCR');
    expect(byId.get('contact')?.payload.contact?.email).toBe('fulano@example.com');
    expect(byId.get('experience')?.payload.experience?.[0]?.current).toBe(true);
    expect(byId.get('education')?.payload.education?.[0]?.degree).toContain('Sistemas');
    expect(byId.get('skills')?.payload.skills?.[0]?.items).toContain('React');
  });
});
