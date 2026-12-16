import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import { useResumeStore } from '../../core/store/useResumeStore';
import type { DateFormatOption } from '../../core/types/resume';
import { getPresentLabel, getResumeHeading } from '../../i18n/registry';
import { useTranslation } from '../../i18n/useTranslation';

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LanguageModal: React.FC<LanguageModalProps> = ({ isOpen, onClose }) => {
  const { t, uiLocale, setUiLocale, availableLocales } = useTranslation();
  const resume = useResumeStore((s) => s.resume);
  const setResumeLocale = useResumeStore((s) => s.setResumeLocale);
  const setDateFormat = useResumeStore((s) => s.setDateFormat);
  const setPresentLabel = useResumeStore((s) => s.setPresentLabel);
  const setHeadingOverride = useResumeStore((s) => s.setHeadingOverride);
  const resetHeadingOverrides = useResumeStore((s) => s.resetHeadingOverrides);

  if (!isOpen) return null;

  return (
    <div
      data-no-print
      className="fixed inset-0 z-50 bg-primary/40 flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-surface border border-outline-strong rounded flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-outline flex items-start justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md font-semibold text-on-surface">
              {t('ui.settingsModal.title')}
            </h2>
            <p className="text-body-sm text-text-secondary mt-0.5">
              {t('ui.settingsModal.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('ui.settingsModal.done')}
            className="w-8 h-8 inline-flex items-center justify-center border border-outline rounded text-text-secondary hover:text-on-surface hover:border-outline-strong cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Interface Language */}
          <div className="space-y-2">
            <span className="font-label text-label-sm font-medium text-text-secondary">
              {t('ui.settingsModal.interfaceLanguage')}
            </span>
            <div className="flex flex-wrap gap-2">
              {availableLocales.map((loc) => {
                const active = uiLocale === loc.code;
                return (
                  <button
                    key={loc.code}
                    type="button"
                    onClick={() => setUiLocale(loc.code)}
                    className={`h-9 px-3 border rounded inline-flex items-center gap-2 text-label-sm font-medium cursor-pointer transition-colors duration-100 ${
                      active
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
                    }`}
                  >
                    <span
                      className={`font-mono text-mono-sm ${
                        active ? 'text-white/80' : 'text-text-secondary'
                      }`}
                    >
                      {loc.shortCode}
                    </span>
                    <span>{loc.nativeName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Resume Content Language */}
          <div className="space-y-2 pt-4 border-t border-outline">
            <div>
              <span className="font-label text-label-sm font-medium text-text-secondary">
                {t('ui.settingsModal.resumeLanguage')}
              </span>
              <p className="text-body-sm text-text-secondary mt-0.5">
                {t('ui.settingsModal.resumeLanguageHint')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableLocales.map((loc) => {
                const active = resume.locale === loc.code;
                return (
                  <button
                    key={loc.code}
                    type="button"
                    onClick={() => setResumeLocale(loc.code)}
                    className={`h-9 px-3 border rounded inline-flex items-center gap-2 text-label-sm font-medium cursor-pointer transition-colors duration-100 ${
                      active
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
                    }`}
                  >
                    <span
                      className={`font-mono text-mono-sm ${
                        active ? 'text-white/80' : 'text-text-secondary'
                      }`}
                    >
                      {loc.shortCode}
                    </span>
                    <span>{loc.nativeName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date Format & Present Label */}
          <div className="pt-4 border-t border-outline grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm font-medium text-text-secondary">
                {t('ui.settingsModal.dateFormat')}
              </span>
              <select
                value={resume.dateFormat}
                onChange={(e) => setDateFormat(e.target.value as DateFormatOption)}
                className="h-10 px-3 bg-surface text-on-surface border border-outline rounded text-body-sm focus:border-outline-strong focus:outline-none"
              >
                <option value="yyyy">{t('ui.settingsModal.formatYyyy')}</option>
                <option value="mm_yyyy">{t('ui.settingsModal.formatMmYyyy')}</option>
                <option value="dd_mm_yyyy">{t('ui.settingsModal.formatDdMmYyyy')}</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm font-medium text-text-secondary">
                {t('ui.settingsModal.presentLabel')}
              </span>
              <input
                type="text"
                value={resume.presentLabel ?? ''}
                onChange={(e) => setPresentLabel(e.target.value)}
                placeholder={getPresentLabel(resume.locale)}
                className="h-10 px-3 bg-surface text-on-surface border border-outline rounded text-body-sm focus:border-outline-strong focus:outline-none"
              />
            </label>
          </div>

          {/* Section Title Overrides */}
          <div className="pt-4 border-t border-outline space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-text-secondary">
                {t('ui.settingsModal.sectionHeadings')}
              </span>
              <button
                type="button"
                onClick={resetHeadingOverrides}
                className="inline-flex items-center gap-1.5 text-label-sm text-text-secondary hover:text-on-surface cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('ui.settingsModal.resetHeadings')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {resume.sectionOrder.map((sectionId, idx) => {
                const defaultHeading = getResumeHeading(
                  resume.locale,
                  sectionId,
                  {},
                  resume.customSections,
                );
                return (
                  <label key={sectionId} className="flex flex-col gap-1">
                    <span className="font-mono text-mono-sm text-text-secondary">
                      {String(idx + 1).padStart(2, '0')} · {defaultHeading}
                    </span>
                    <input
                      type="text"
                      value={resume.headingOverrides[sectionId] ?? ''}
                      onChange={(e) => setHeadingOverride(sectionId, e.target.value)}
                      placeholder={defaultHeading}
                      className="h-9 px-3 bg-surface text-on-surface border border-outline rounded text-body-sm focus:border-outline-strong focus:outline-none"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-outline bg-surface-muted/50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 bg-primary text-on-primary rounded text-label-lg font-medium hover:bg-primary/90 cursor-pointer"
          >
            {t('ui.settingsModal.done')}
          </button>
        </div>
      </div>
    </div>
  );
};
