import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../../core/store/useResumeStore';
import type { CourseItem } from '../../../core/types/resume';
import { createId } from '../../../core/utils/id';
import { useTranslation } from '../../../i18n/useTranslation';
import { TextField } from '../FieldControls';

export const CoursesEditor: React.FC = () => {
  const { t } = useTranslation();
  const items = useResumeStore((s) => s.resume.sections.courses);
  const setSectionItems = useResumeStore((s) => s.setSectionItems);

  const addItem = () => {
    const next: CourseItem = {
      id: createId('crs'),
      title: '',
      issuer: '',
      date: '',
      url: '',
    };
    setSectionItems('courses', [...items, next]);
  };

  const updateItem = (id: string, patch: Partial<CourseItem>) => {
    setSectionItems(
      'courses',
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const removeItem = (id: string) => {
    setSectionItems(
      'courses',
      items.filter((item) => item.id !== id),
    );
  };

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="text-body-sm text-text-secondary">{t('ui.editor.emptyItems')}</p>
      )}

      {items.map((item) => (
        <div
          key={item.id}
          className="pt-3 first:pt-0 border-t first:border-t-0 border-outline space-y-2.5"
        >
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <TextField
                label={t('ui.fields.courseTitle')}
                value={item.title}
                onChange={(v) => updateItem(item.id, { title: v })}
              />
            </div>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              aria-label={t('ui.editor.removeItem')}
              className="h-10 w-10 inline-flex items-center justify-center border border-outline rounded text-text-secondary hover:text-accent hover:border-outline-strong cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField
              label={t('ui.fields.issuer')}
              value={item.issuer}
              onChange={(v) => updateItem(item.id, { issuer: v })}
            />
            <TextField
              label={t('ui.fields.date')}
              value={item.date}
              onChange={(v) => updateItem(item.id, { date: v })}
              placeholder="2024"
            />
          </div>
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
