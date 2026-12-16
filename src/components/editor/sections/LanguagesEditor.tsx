import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../../core/store/useResumeStore';
import type { LanguageItem } from '../../../core/types/resume';
import { createId } from '../../../core/utils/id';
import { useTranslation } from '../../../i18n/useTranslation';
import { TextField } from '../FieldControls';

export const LanguagesEditor: React.FC = () => {
  const { t } = useTranslation();
  const items = useResumeStore((s) => s.resume.sections.languages);
  const setSectionItems = useResumeStore((s) => s.setSectionItems);

  const addItem = () => {
    const next: LanguageItem = { id: createId('lng'), name: '', proficiency: '' };
    setSectionItems('languages', [...items, next]);
  };

  const updateItem = (id: string, patch: Partial<LanguageItem>) => {
    setSectionItems(
      'languages',
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const removeItem = (id: string) => {
    setSectionItems(
      'languages',
      items.filter((item) => item.id !== id),
    );
  };

  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="text-body-sm text-text-secondary">{t('ui.editor.emptyItems')}</p>
      )}

      {items.map((item) => (
        <div key={item.id} className="grid grid-cols-[1fr_1fr_40px] gap-2 items-end">
          <TextField
            label={t('ui.fields.languageName')}
            value={item.name}
            onChange={(v) => updateItem(item.id, { name: v })}
          />
          <TextField
            label={t('ui.fields.proficiency')}
            value={item.proficiency}
            onChange={(v) => updateItem(item.id, { proficiency: v })}
          />
          <button
            type="button"
            onClick={() => removeItem(item.id)}
            aria-label={t('ui.editor.removeItem')}
            className="h-10 w-10 inline-flex items-center justify-center border border-outline rounded text-text-secondary hover:text-accent hover:border-outline-strong cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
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
