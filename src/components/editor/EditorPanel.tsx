import React, { useState } from 'react';
import { FileText, Plus, ScanText } from 'lucide-react';
import { PROJECT_META } from '../../core/config/project';
import { useResumeStore } from '../../core/store/useResumeStore';
import { isCustomSectionId, type SectionId } from '../../core/types/resume';
import { getResumeHeading } from '../../i18n/registry';
import { useTranslation } from '../../i18n/useTranslation';
import { SectionAccordion } from './SectionAccordion';
import { AdditionalEditor } from './sections/AdditionalEditor';
import { ContactEditor } from './sections/ContactEditor';
import { CoursesEditor } from './sections/CoursesEditor';
import { CustomSectionEditor } from './sections/CustomSectionEditor';
import { EducationEditor } from './sections/EducationEditor';
import { ExperienceEditor } from './sections/ExperienceEditor';
import { LanguagesEditor } from './sections/LanguagesEditor';
import { ProjectsEditor } from './sections/ProjectsEditor';
import { SkillsEditor } from './sections/SkillsEditor';
import { SummaryEditor } from './sections/SummaryEditor';

interface EditorPanelProps {
  onOpenImport: (initialTab?: 'file' | 'paste') => void;
  onOpenAbout: () => void;
}

export const EditorPanel: React.FC<EditorPanelProps> = ({
  onOpenImport,
  onOpenAbout,
}) => {
  const { t } = useTranslation();
  const resume = useResumeStore((s) => s.resume);
  const moveSection = useResumeStore((s) => s.moveSection);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);
  const setHeadingOverride = useResumeStore((s) => s.setHeadingOverride);
  const addCustomSection = useResumeStore((s) => s.addCustomSection);
  const deleteCustomSection = useResumeStore((s) => s.deleteCustomSection);

  const [openSection, setOpenSection] = useState<SectionId | null>('contact');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [addingCustom, setAddingCustom] = useState(false);
  const [customTitle, setCustomTitle] = useState('');

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const createdId = addCustomSection(customTitle.trim());
    setCustomTitle('');
    setAddingCustom(false);
    setOpenSection(createdId);
  };

  const renderEditorBody = (id: SectionId) => {
    if (isCustomSectionId(id)) {
      return <CustomSectionEditor sectionId={id} />;
    }
    switch (id) {
      case 'contact':
        return <ContactEditor />;
      case 'summary':
        return <SummaryEditor />;
      case 'experience':
        return <ExperienceEditor />;
      case 'projects':
        return <ProjectsEditor />;
      case 'skills':
        return <SkillsEditor />;
      case 'education':
        return <EducationEditor />;
      case 'courses':
        return <CoursesEditor />;
      case 'languages':
        return <LanguagesEditor />;
      case 'additional':
        return <AdditionalEditor />;
      default:
        return null;
    }
  };

  return (
    <aside
      data-no-print
      className="w-full lg:w-[460px] xl:w-[480px] shrink-0 bg-surface lg:border-r border-outline flex flex-col lg:h-[calc(100vh-56px)] lg:overflow-y-auto"
    >
      {/* Mobile Quick Actions + Section Header */}
      <div className="px-4 py-3 border-b border-outline bg-surface-muted/50 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-text-secondary">
              {t('ui.editor.sectionsHeading')}
            </span>
            <span className="inline-flex items-center px-1.5 py-0.5 bg-surface border border-outline rounded-sm font-mono text-mono-sm text-on-surface tabular-nums">
              {resume.sectionOrder.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setAddingCustom((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 h-8 bg-surface text-on-surface border border-outline rounded text-label-sm font-medium hover:border-outline-strong hover:bg-surface-muted transition-colors duration-100 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-accent" />
            <span>{t('ui.editor.newSection')}</span>
          </button>
        </div>

        {/* Mobile Import Shortcuts */}
        <div className="grid grid-cols-2 gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => onOpenImport('file')}
            className="h-10 inline-flex items-center justify-center gap-1.5 bg-surface text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong"
          >
            <ScanText className="w-4 h-4 text-accent" />
            <span>{t('ui.topBar.import')}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenImport('paste')}
            className="h-10 inline-flex items-center justify-center gap-1.5 bg-surface text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong"
          >
            <FileText className="w-4 h-4 text-text-secondary" />
            <span>{t('ui.topBar.pasteText')}</span>
          </button>
        </div>

        {addingCustom && (
          <form
            onSubmit={handleCreateCustom}
            className="pt-2 border-t border-outline flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={t('ui.editor.newSectionPlaceholder')}
              autoFocus
              className="flex-1 h-9 px-3 bg-surface text-on-surface border border-outline-strong rounded text-body-sm focus:outline-none"
            />
            <div className="flex gap-1.5">
              <button
                type="submit"
                className="px-3 h-9 bg-primary text-on-primary rounded text-label-sm font-medium cursor-pointer"
              >
                {t('ui.editor.createSection')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingCustom(false);
                  setCustomTitle('');
                }}
                className="px-2.5 h-9 bg-surface text-text-secondary border border-outline rounded text-label-sm cursor-pointer"
              >
                {t('ui.editor.cancel')}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Modular Section List */}
      <div className="flex-1">
        {resume.sectionOrder.map((sectionId, idx) => {
          const title = getResumeHeading(
            resume.locale,
            sectionId,
            resume.headingOverrides,
            resume.customSections,
          );
          const isVisible = resume.sectionVisibility[sectionId] ?? true;

          return (
            <SectionAccordion
              key={sectionId}
              sectionId={sectionId}
              index={idx}
              total={resume.sectionOrder.length}
              title={title}
              headingOverride={resume.headingOverrides[sectionId] ?? ''}
              isVisible={isVisible}
              isOpen={openSection === sectionId}
              onToggleOpen={() =>
                setOpenSection((curr) => (curr === sectionId ? null : sectionId))
              }
              onToggleVisible={() => toggleSectionVisibility(sectionId)}
              onMoveUp={() => moveSection(idx, idx - 1)}
              onMoveDown={() => moveSection(idx, idx + 1)}
              onChangeHeadingOverride={(val) => setHeadingOverride(sectionId, val)}
              onDeleteCustom={
                isCustomSectionId(sectionId)
                  ? () => deleteCustomSection(sectionId)
                  : undefined
              }
              onDragStart={() => setDragIndex(idx)}
              onDragOver={() => {}}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== idx) {
                  moveSection(dragIndex, idx);
                }
                setDragIndex(null);
              }}
            >
              {renderEditorBody(sectionId)}
            </SectionAccordion>
          );
        })}
      </div>

      {/* Project & Author Attribution Footer */}
      <footer className="px-4 py-3 border-t border-outline bg-surface-muted/50 flex flex-wrap items-center justify-between gap-2 text-body-sm text-text-secondary">
        <span>
          {t('ui.about.createdBy')}{' '}
          <a
            href={PROJECT_META.authorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-on-surface hover:text-accent transition-colors duration-100"
          >
            {PROJECT_META.authorName}
          </a>
        </span>
        <div className="flex items-center gap-3 font-mono text-mono-sm">
          <a
            href={PROJECT_META.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-on-surface transition-colors duration-100"
          >
            GitHub
          </a>
          <button
            type="button"
            onClick={onOpenAbout}
            className="hover:text-on-surface transition-colors duration-100 cursor-pointer"
          >
            {t('ui.about.about')}
          </button>
        </div>
      </footer>
    </aside>
  );
};
