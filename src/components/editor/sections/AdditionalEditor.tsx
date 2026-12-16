import React from 'react';
import { useResumeStore } from '../../../core/store/useResumeStore';
import { useTranslation } from '../../../i18n/useTranslation';
import { TextAreaField } from '../FieldControls';

export const AdditionalEditor: React.FC = () => {
  const { t } = useTranslation();
  const additional = useResumeStore((s) => s.resume.sections.additional);
  const setAdditional = useResumeStore((s) => s.setAdditional);

  return (
    <div className="space-y-3">
      <TextAreaField
        label={t('ui.fields.additionalText')}
        value={additional.text}
        onChange={(v) => setAdditional({ text: v })}
        rows={2}
      />
      <TextAreaField
        label={t('ui.fields.additionalItems')}
        value={additional.items.join('\n')}
        onChange={(v) =>
          setAdditional({
            items: v.split('\n').filter((line) => line.length > 0),
          })
        }
        rows={3}
      />
    </div>
  );
};
