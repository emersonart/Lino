import { describe, expect, it } from 'vitest';
import { availableLocales, getResumeHeading, translate } from '../i18n/registry';

describe('Auto-Discovered i18n System', () => {
  it('auto-discovers en, pt-BR, and es locales', () => {
    const codes = availableLocales.map((l) => l.code);
    expect(codes).toContain('en');
    expect(codes).toContain('pt-BR');
    expect(codes).toContain('es');
  });

  it('translates UI keys with fallback and parameter interpolation', () => {
    expect(translate('en', 'ui.topBar.exportPdf')).toBe('Export PDF');
    expect(translate('pt-BR', 'ui.topBar.exportPdf')).toBe('Exportar PDF');
    expect(translate('es', 'ui.topBar.exportPdf')).toBe('Exportar PDF');
    expect(translate('en', 'ui.importModal.confidence', { value: 97 })).toBe('97% match');
  });

  it('resolves resume section headings with custom overrides', () => {
    expect(getResumeHeading('pt-BR', 'experience', {}, [])).toBe('Experiência');
    expect(
      getResumeHeading('pt-BR', 'experience', { experience: 'Trajetória' }, []),
    ).toBe('Trajetória');
  });
});
