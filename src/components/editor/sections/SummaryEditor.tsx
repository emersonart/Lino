import React from 'react';
import { useResumeStore } from '../../../core/store/useResumeStore';
import { useTranslation } from '../../../i18n/useTranslation';
import { TextAreaField } from '../FieldControls';

export const SummaryEditor: React.FC = () => {
  const { t } = useTranslation();
  const text = useResumeStore((s) => s.resume.sections.summary.text);
  const setSummary = useResumeStore((s) => s.setSummary);

  return (
    <TextAreaField
      label={t('ui.fields.summary')}
      value={text}
      onChange={setSummary}
      placeholder={t('ui.fields.summaryPlaceholder')}
      rows={4}
    />
  );
};
