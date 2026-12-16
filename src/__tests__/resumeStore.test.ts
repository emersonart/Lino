import { beforeEach, describe, expect, it } from 'vitest';
import { useResumeStore } from '../core/store/useResumeStore';

describe('Resume Workspace Store', () => {
  beforeEach(() => {
    localStorage.clear();
    useResumeStore.getState().loadSample('en');
  });

  it('reorders sections and supports undo/redo', () => {
    const before = [...useResumeStore.getState().resume.sectionOrder];
    useResumeStore.getState().moveSection(1, 2);
    const after = useResumeStore.getState().resume.sectionOrder;

    expect(after[1]).toBe(before[2]);
    expect(after[2]).toBe(before[1]);

    useResumeStore.getState().undo();
    expect(useResumeStore.getState().resume.sectionOrder).toEqual(before);

    useResumeStore.getState().redo();
    expect(useResumeStore.getState().resume.sectionOrder).toEqual(after);
  });

  it('creates, updates, and deletes custom sections', () => {
    const customId = useResumeStore.getState().addCustomSection('Publications');
    expect(useResumeStore.getState().resume.sectionOrder).toContain(customId);

    useResumeStore.getState().updateCustomSectionTitle(customId, 'Selected Papers');
    const found = useResumeStore
      .getState()
      .resume.customSections.find((s) => s.id === customId);
    expect(found?.title).toBe('Selected Papers');

    useResumeStore.getState().deleteCustomSection(customId);
    expect(useResumeStore.getState().resume.sectionOrder).not.toContain(customId);
  });

  it('exports and re-imports a valid .lino.json project file', () => {
    useResumeStore.getState().updateContact({ fullName: 'Ada Lovelace' });
    useResumeStore.getState().updateCustomization({ themeId: 'rams-mono' });

    const exported = useResumeStore.getState().exportProjectFile();
    useResumeStore.getState().resetBlank();
    expect(useResumeStore.getState().resume.contact.fullName).toBe('');

    const ok = useResumeStore.getState().importProjectFile(exported);
    expect(ok).toBe(true);
    expect(useResumeStore.getState().resume.contact.fullName).toBe('Ada Lovelace');
    expect(useResumeStore.getState().customization.themeId).toBe('rams-mono');
  });
});
