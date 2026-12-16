import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../../core/store/useResumeStore';
import type { SkillGroup } from '../../../core/types/resume';
import { createId } from '../../../core/utils/id';
import { useTranslation } from '../../../i18n/useTranslation';
import { TextField } from '../FieldControls';

export const SkillsEditor: React.FC = () => {
  const { t } = useTranslation();
  const items = useResumeStore((s) => s.resume.sections.skills);
  const setSectionItems = useResumeStore((s) => s.setSectionItems);

  const addGroup = () => {
    const next: SkillGroup = { id: createId('skl'), category: '', items: [] };
    setSectionItems('skills', [...items, next]);
  };

  const updateGroup = (id: string, patch: Partial<SkillGroup>) => {
    setSectionItems(
      'skills',
      items.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    );
  };

  const removeGroup = (id: string) => {
    setSectionItems(
      'skills',
      items.filter((g) => g.id !== id),
    );
  };

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="text-body-sm text-text-secondary">{t('ui.editor.emptyItems')}</p>
      )}

      {items.map((grp) => (
        <div
          key={grp.id}
          className="pt-3 first:pt-0 border-t first:border-t-0 border-outline space-y-2.5"
        >
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <TextField
                label={t('ui.fields.skillCategory')}
                value={grp.category}
                onChange={(v) => updateGroup(grp.id, { category: v })}
              />
            </div>
            <button
              type="button"
              onClick={() => removeGroup(grp.id)}
              aria-label={t('ui.editor.removeItem')}
              className="h-10 w-10 inline-flex items-center justify-center border border-outline rounded text-text-secondary hover:text-accent hover:border-outline-strong cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <TextField
            label={t('ui.fields.skillItems')}
            value={grp.items.join(', ')}
            onChange={(v) =>
              updateGroup(grp.id, {
                items: v
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
      ))}

      <button
        type="button"
        onClick={addGroup}
        className="w-full h-10 inline-flex items-center justify-center gap-1.5 bg-surface-muted text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong transition-colors duration-100 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>{t('ui.editor.addItem')}</span>
      </button>
    </div>
  );
};
