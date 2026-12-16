import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../../core/store/useResumeStore';
import type { EducationItem } from '../../../core/types/resume';
import { createId } from '../../../core/utils/id';
import { useTranslation } from '../../../i18n/useTranslation';
import { TextAreaField, TextField } from '../FieldControls';

export const EducationEditor: React.FC = () => {
  const { t } = useTranslation();
  const items = useResumeStore((s) => s.resume.sections.education);
  const setSectionItems = useResumeStore((s) => s.setSectionItems);

  const addItem = () => {
    const next: EducationItem = {
      id: createId('edu'),
      degree: '',
      institution: '',
      location: '',
      startDate: '',
      endDate: '',
      notes: '',
    };
    setSectionItems('education', [...items, next]);
  };

  const updateItem = (id: string, patch: Partial<EducationItem>) => {
    setSectionItems(
      'education',
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const removeItem = (id: string) => {
    setSectionItems(
      'education',
      items.filter((item) => item.id !== id),
    );
  };

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="text-body-sm text-text-secondary">{t('ui.editor.emptyItems')}</p>
      )}

      {items.map((item, idx) => (
        <div
          key={item.id}
          className="pt-3 first:pt-0 border-t first:border-t-0 border-outline space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm text-text-secondary">
              #{String(idx + 1).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="inline-flex items-center gap-1 text-label-sm text-text-secondary hover:text-accent cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('ui.editor.removeItem')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField
              label={t('ui.fields.degree')}
              value={item.degree}
              onChange={(v) => updateItem(item.id, { degree: v })}
            />
            <TextField
              label={t('ui.fields.institution')}
              value={item.institution}
              onChange={(v) => updateItem(item.id, { institution: v })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <TextField
              label={t('ui.fields.location')}
              value={item.location}
              onChange={(v) => updateItem(item.id, { location: v })}
            />
            <TextField
              label={t('ui.fields.startDate')}
              value={item.startDate}
              onChange={(v) => updateItem(item.id, { startDate: v })}
              placeholder="2015"
            />
            <TextField
              label={t('ui.fields.endDate')}
              value={item.endDate}
              onChange={(v) => updateItem(item.id, { endDate: v })}
              placeholder="2019"
            />
          </div>

          <TextAreaField
            label={t('ui.fields.notes')}
            value={item.notes}
            onChange={(v) => updateItem(item.id, { notes: v })}
            rows={2}
          />
        </div>
      ))}

      <button
        type="button"
        onClick={addItem}
        className="w-full h-10 inline-flex items-center justify-center gap-1.5 bg-surface-muted text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong transition-colors duration-100 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>{t('ui.editor.addItem')}</span>
      </button>
    </div>
  );
};
