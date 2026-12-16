import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GripVertical,
  Trash2,
} from 'lucide-react';
import { isCustomSectionId, type SectionId } from '../../core/types/resume';
import { useTranslation } from '../../i18n/useTranslation';

interface SectionAccordionProps {
  sectionId: SectionId;
  index: number;
  total: number;
  title: string;
  headingOverride: string;
  isVisible: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
  onToggleVisible: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onChangeHeadingOverride: (value: string) => void;
  onDeleteCustom?: () => void;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: () => void;
  children: React.ReactNode;
}

export const SectionAccordion: React.FC<SectionAccordionProps> = ({
  sectionId,
  index,
  total,
  title,
  headingOverride,
  isVisible,
  isOpen,
  onToggleOpen,
  onToggleVisible,
  onMoveUp,
  onMoveDown,
  onChangeHeadingOverride,
  onDeleteCustom,
  onDragStart,
  onDragOver,
  onDrop,
  children,
}) => {
  const { t } = useTranslation();
  const [dragOver, setDragOver] = useState(false);
  const indexStr = String(index + 1).padStart(2, '0');
  const isCustom = isCustomSectionId(sectionId);

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
        onDragOver(e);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        onDrop();
      }}
      className={`border-b border-outline bg-surface transition-colors duration-100 ${
        dragOver ? 'border-t-2 border-t-accent bg-surface-muted/40' : ''
      }`}
    >
      {/* Header Row */}
      <div
        className={`flex items-center justify-between gap-2 px-3 py-2.5 min-h-[48px] transition-colors duration-100 ${
          isOpen ? 'bg-surface-muted/60' : 'hover:bg-surface-muted/50'
        }`}
      >
        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={isOpen}
          className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
        >
          <GripVertical className="w-4 h-4 text-text-secondary/70 shrink-0 cursor-grab" />
          <span
            className={`font-mono text-mono-md font-medium tabular-nums shrink-0 ${
              isOpen ? 'text-accent' : 'text-text-secondary'
            }`}
          >
            {indexStr}
          </span>
          <span
            className={`font-headline text-headline-sm font-semibold truncate ${
              isVisible ? 'text-on-surface' : 'text-text-secondary line-through'
            }`}
          >
            {title}
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {sectionId !== 'contact' && (
            <button
              type="button"
              onClick={onToggleVisible}
              title={isVisible ? t('ui.editor.hideSection') : t('ui.editor.showSection')}
              aria-label={isVisible ? t('ui.editor.hideSection') : t('ui.editor.showSection')}
              className="w-8 h-8 inline-flex items-center justify-center rounded border border-transparent text-text-secondary hover:text-on-surface hover:border-outline cursor-pointer"
            >
              {isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-accent" />}
            </button>
          )}

          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            title={t('ui.editor.moveUp')}
            aria-label={t('ui.editor.moveUp')}
            className="w-7 h-8 inline-flex items-center justify-center rounded text-text-secondary hover:text-on-surface disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === total - 1}
            title={t('ui.editor.moveDown')}
            aria-label={t('ui.editor.moveDown')}
            className="w-7 h-8 inline-flex items-center justify-center rounded text-text-secondary hover:text-on-surface disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>

          {isCustom && onDeleteCustom && (
            <button
              type="button"
              onClick={onDeleteCustom}
              title={t('ui.editor.deleteSection')}
              aria-label={t('ui.editor.deleteSection')}
              className="w-8 h-8 inline-flex items-center justify-center rounded text-text-secondary hover:text-accent cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={title}
            className="w-8 h-8 inline-flex items-center justify-center rounded text-text-secondary hover:text-on-surface cursor-pointer"
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Body */}
      {isOpen && (
        <div className="px-4 pb-5 pt-3 border-t border-outline/60 space-y-4">
          {!isCustom && sectionId !== 'contact' && (
            <label className="flex flex-col gap-1">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-text-secondary">
                {t('ui.editor.sectionHeadingOverride')}
              </span>
              <input
                type="text"
                value={headingOverride}
                onChange={(e) => onChangeHeadingOverride(e.target.value)}
                placeholder={t('ui.editor.sectionHeadingPlaceholder')}
                className="w-full h-8 px-2.5 bg-surface-muted text-on-surface border border-outline rounded text-body-sm placeholder:text-text-secondary/60 focus:border-outline-strong focus:bg-surface focus:outline-none transition-colors duration-100"
              />
            </label>
          )}
          {children}
        </div>
      )}
    </div>
  );
};
