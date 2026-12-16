import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../../core/store/useResumeStore';
import type { ProjectItem } from '../../../core/types/resume';
import { createId } from '../../../core/utils/id';
import { useTranslation } from '../../../i18n/useTranslation';
import { TextAreaField, TextField } from '../FieldControls';

export const ProjectsEditor: React.FC = () => {
  const { t } = useTranslation();
  const items = useResumeStore((s) => s.resume.sections.projects);
  const setSectionItems = useResumeStore((s) => s.setSectionItems);

  const addItem = () => {
    const next: ProjectItem = {
      id: createId('prj'),
      name: '',
      role: '',
      url: '',
      period: '',
      description: '',
      highlights: [],
    };
    setSectionItems('projects', [...items, next]);
  };

  const updateItem = (id: string, patch: Partial<ProjectItem>) => {
    setSectionItems(
      'projects',
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const removeItem = (id: string) => {
    setSectionItems(
      'projects',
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
              label={t('ui.fields.projectName')}
              value={item.name}
              onChange={(v) => updateItem(item.id, { name: v })}
            />
            <TextField
              label={t('ui.fields.projectRole')}
              value={item.role}
              onChange={(v) => updateItem(item.id, { role: v })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField
              label={t('ui.fields.url')}
              value={item.url}
              onChange={(v) => updateItem(item.id, { url: v })}
            />
            <TextField
              label={t('ui.fields.period')}
              value={item.period}
              onChange={(v) => updateItem(item.id, { period: v })}
            />
          </div>

          <TextAreaField
            label={t('ui.fields.description')}
            value={item.description}
            onChange={(v) => updateItem(item.id, { description: v })}
            rows={2}
          />

          <TextAreaField
            label={t('ui.fields.highlights')}
            value={item.highlights.join('\n')}
            onChange={(v) =>
              updateItem(item.id, {
                highlights: v.split('\n').filter((line) => line.length > 0),
              })
            }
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
