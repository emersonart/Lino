import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../../core/store/useResumeStore';
import type { ExperienceItem } from '../../../core/types/resume';
import { createId } from '../../../core/utils/id';
import { useTranslation } from '../../../i18n/useTranslation';
import { TextAreaField, TextField } from '../FieldControls';

export const ExperienceEditor: React.FC = () => {
  const { t } = useTranslation();
  const items = useResumeStore((s) => s.resume.sections.experience);
  const setSectionItems = useResumeStore((s) => s.setSectionItems);

  const addItem = () => {
    const next: ExperienceItem = {
      id: createId('exp'),
      role: '',
      organization: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      highlights: [],
    };
    setSectionItems('experience', [...items, next]);
  };

  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
    setSectionItems(
      'experience',
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const removeItem = (id: string) => {
    setSectionItems(
      'experience',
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
              label={t('ui.fields.role')}
              value={item.role}
              onChange={(v) => updateItem(item.id, { role: v })}
            />
            <TextField
              label={t('ui.fields.organization')}
              value={item.organization}
              onChange={(v) => updateItem(item.id, { organization: v })}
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
              placeholder="2022"
            />
            <TextField
              label={t('ui.fields.endDate')}
              value={item.endDate}
              disabled={item.current}
              onChange={(v) => updateItem(item.id, { endDate: v })}
              placeholder="2025"
            />
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={item.current}
              onChange={(e) => updateItem(item.id, { current: e.target.checked })}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-body-sm text-on-surface">{t('ui.fields.current')}</span>
          </label>

          <TextAreaField
            label={t('ui.fields.highlights')}
            value={item.highlights.join('\n')}
            onChange={(v) =>
              updateItem(item.id, {
                highlights: v.split('\n').filter((line) => line.length > 0),
              })
            }
            rows={3}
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
