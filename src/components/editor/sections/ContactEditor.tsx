import React, { useRef } from 'react';
import { ImagePlus, Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../../core/store/useResumeStore';
import { createId } from '../../../core/utils/id';
import {
  MAX_PHOTO_FILE_BYTES,
  isSafeImageDataUrl,
} from '../../../core/utils/sanitize';
import { useTranslation } from '../../../i18n/useTranslation';
import { TextField } from '../FieldControls';

export const ContactEditor: React.FC = () => {
  const { t } = useTranslation();
  const contact = useResumeStore((s) => s.resume.contact);
  const updateContact = useResumeStore((s) => s.updateContact);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (
      file.size > MAX_PHOTO_FILE_BYTES ||
      !/^image\/(png|jpe?g|webp)$/i.test(file.type)
    ) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && isSafeImageDataUrl(reader.result)) {
        updateContact({
          photo: { dataUrl: reader.result, alt: contact.fullName || 'Profile photo' },
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const addLink = () => {
    updateContact({
      links: [...contact.links, { id: createId('lnk'), label: '', url: '' }],
    });
  };

  const updateLink = (id: string, field: 'label' | 'url', value: string) => {
    updateContact({
      links: contact.links.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    });
  };

  const removeLink = (id: string) => {
    updateContact({
      links: contact.links.filter((item) => item.id !== id),
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <TextField
          label={t('ui.fields.fullName')}
          value={contact.fullName}
          onChange={(v) => updateContact({ fullName: v })}
          placeholder={t('ui.fields.fullNamePlaceholder')}
        />
        <TextField
          label={t('ui.fields.headline')}
          value={contact.headline}
          onChange={(v) => updateContact({ headline: v })}
          placeholder={t('ui.fields.headlinePlaceholder')}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <TextField
          label={t('ui.fields.email')}
          type="email"
          value={contact.email}
          onChange={(v) => updateContact({ email: v })}
          placeholder={t('ui.fields.emailPlaceholder')}
        />
        <TextField
          label={t('ui.fields.phone')}
          type="tel"
          value={contact.phone}
          onChange={(v) => updateContact({ phone: v })}
          placeholder={t('ui.fields.phonePlaceholder')}
        />
      </div>

      <TextField
        label={t('ui.fields.location')}
        value={contact.location}
        onChange={(v) => updateContact({ location: v })}
        placeholder={t('ui.fields.locationPlaceholder')}
      />

      {/* Optional Profile Photo */}
      <div className="pt-2 border-t border-outline/70">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-label text-label-sm font-medium text-text-secondary">
              {t('ui.fields.photo')}
            </div>
            <p className="text-body-sm text-text-secondary mt-0.5">
              {t('ui.fields.photoHint')}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {contact.photo?.dataUrl && (
              <img
                src={contact.photo.dataUrl}
                alt={contact.fullName || 'Profile'}
                className="w-10 h-10 object-cover border border-outline rounded-sm"
              />
            )}
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 h-9 bg-surface text-on-surface border border-outline rounded text-label-sm font-medium hover:border-outline-strong hover:bg-surface-muted transition-colors duration-100 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 text-text-secondary" />
              <span>
                {contact.photo ? t('ui.fields.replacePhoto') : t('ui.fields.uploadPhoto')}
              </span>
            </button>
            {contact.photo && (
              <button
                type="button"
                onClick={() => updateContact({ photo: null })}
                aria-label={t('ui.fields.removePhoto')}
                className="inline-flex items-center justify-center w-9 h-9 bg-surface text-text-secondary border border-outline rounded hover:text-accent hover:border-outline-strong transition-colors duration-100 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        <input
          ref={photoInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={handlePhotoUpload}
        />
      </div>

      {/* Links */}
      <div className="pt-2 border-t border-outline/70 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm font-medium text-text-secondary">
            {t('ui.fields.links')}
          </span>
          <button
            type="button"
            onClick={addLink}
            className="inline-flex items-center gap-1 px-2.5 h-8 bg-surface text-on-surface border border-outline rounded text-label-sm font-medium hover:border-outline-strong hover:bg-surface-muted transition-colors duration-100 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('ui.fields.addLink')}</span>
          </button>
        </div>

        {contact.links.map((lnk) => (
          <div key={lnk.id} className="grid grid-cols-[110px_1fr_36px] gap-2 items-center">
            <input
              type="text"
              value={lnk.label}
              onChange={(e) => updateLink(lnk.id, 'label', e.target.value)}
              placeholder={t('ui.fields.linkLabel')}
              className="h-9 px-2.5 bg-surface text-on-surface border border-outline rounded text-body-sm focus:border-outline-strong focus:outline-none"
            />
            <input
              type="text"
              value={lnk.url}
              onChange={(e) => updateLink(lnk.id, 'url', e.target.value)}
              placeholder={t('ui.fields.linkUrl')}
              className="h-9 px-2.5 bg-surface text-on-surface border border-outline rounded text-body-sm focus:border-outline-strong focus:outline-none"
            />
            <button
              type="button"
              onClick={() => removeLink(lnk.id)}
              aria-label={t('ui.editor.removeItem')}
              className="h-9 w-9 inline-flex items-center justify-center border border-outline rounded text-text-secondary hover:text-accent hover:border-outline-strong cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
