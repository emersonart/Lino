import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../../core/store/useResumeStore';
import type { CustomSectionId } from '../../../core/types/resume';
import { useTranslation } from '../../../i18n/useTranslation';
import { TextAreaField, TextField } from '../FieldControls';

interface CustomSectionEditorProps {
  sectionId: CustomSectionId;
}

export const CustomSectionEditor: React.FC<CustomSectionEditorProps> = ({ sectionId }) => {
  const { t } = useTranslation();
  const customSection = useResumeStore((s) =>
    s.resume.customSections.find((sec) => sec.id === sectionId),
  );
  const updateCustomSectionTitle = useResumeStore((s) => s.updateCustomSectionTitle);
  const addCustomSectionItem = useResumeStore((s) => s.addCustomSectionItem);
  const updateCustomSectionItem = useResumeStore((s) => s.updateCustomSectionItem);
  const removeCustomSectionItem = useResumeStore((s) => s.removeCustomSectionItem);

  if (!customSection) return null;

  return (
    <div className="space-y-4">
      <TextField
        label={t('ui.fields.customTitle')}
        value={customSection.title}
        onChange={(v) => updateCustomSectionTitle(sectionId, v)}
      />

      {customSection.items.map((item, idx) => (
        <div
          key={item.id}
          className="pt-3 border-t border-outline space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm text-text-secondary">
              #{String(idx + 1).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => removeCustomSectionItem(sectionId, item.id)}
              className="inline-flex items-center gap-1 text-label-sm text-text-secondary hover:text-accent cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('ui.editor.removeItem')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField
              label={t('ui.fields.itemTitle')}
              value={item.title}
              onChange={(v) => updateCustomSectionItem(sectionId, item.id, { title: v })}
            />
            <TextField
              label={t('ui.fields.period')}
              value={item.period}
              onChange={(v) => updateCustomSectionItem(sectionId, item.id, { period: v })}
            />
          </div>

          <TextField
            label={t('ui.fields.itemSubtitle')}
            value={item.subtitle}
            onChange={(v) => updateCustomSectionItem(sectionId, item.id, { subtitle: v })}
          />

          <TextAreaField
            label={t('ui.fields.itemDescription')}
            value={item.description}
            onChange={(v) =>
              updateCustomSectionItem(sectionId, item.id, { description: v })
            }
            rows={2}
          />
        </div>
      ))}

      <button
        type="button"
        onClick={() => addCustomSectionItem(sectionId)}
        className="w-full h-10 inline-flex items-center justify-center gap-1.5 bg-surface-muted text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong transition-colors duration-100 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>{t('ui.editor.addItem')}</span>
      </button>
    </div>
  );
};
