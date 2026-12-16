import React from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { useResumeStore } from '../../core/store/useResumeStore';
import { useTranslation } from '../../i18n/useTranslation';
import { getThemeById, themes } from '../../themes/registry';
import { isLightColor, resolveThemeColor } from '../../themes/shared';
import type { ThemeLayoutType, ThemeManifest } from '../../themes/types';

interface ThemeDrawerProps {
  inline?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

const ThemeThumbnail: React.FC<{
  layoutType: ThemeLayoutType;
  accent: string;
  sidebarBg?: string;
}> = ({ layoutType, accent, sidebarBg = '#161920' }) => {
  if (layoutType === 'sidebar') {
    const light = isLightColor(sidebarBg);
    return (
      <div className="w-14 h-18 border border-outline bg-white grid grid-cols-[34%_66%] overflow-hidden shrink-0">
        <div
          className="p-1 flex flex-col gap-1"
          style={{
            backgroundColor: sidebarBg,
            borderRight: light ? '1px solid #D8DBE0' : undefined,
          }}
        >
          <div
            className="w-3 h-3 rounded-xs mx-auto"
            style={{ backgroundColor: light ? 'rgba(15,17,21,0.7)' : 'rgba(255,255,255,0.8)' }}
          />
          <div className="h-0.5 w-full" style={{ backgroundColor: accent }} />
          <div
            className="h-0.5 w-3/4"
            style={{ backgroundColor: light ? 'rgba(15,17,21,0.35)' : 'rgba(255,255,255,0.4)' }}
          />
          <div
            className="h-0.5 w-full"
            style={{ backgroundColor: light ? 'rgba(15,17,21,0.35)' : 'rgba(255,255,255,0.4)' }}
          />
        </div>
        <div className="p-1.5 flex flex-col gap-1">
          <div className="h-1.5 w-3/4 bg-primary" />
          <div className="h-0.5 w-1/2" style={{ backgroundColor: accent }} />
          <div className="mt-1 h-0.5 w-full bg-outline" />
          <div className="h-0.5 w-5/6 bg-outline" />
          <div className="h-0.5 w-2/3 bg-outline" />
        </div>
      </div>
    );
  }

  if (layoutType === 'single-column') {
    return (
      <div className="w-14 h-18 border border-outline bg-white p-1.5 flex flex-col items-center gap-1 shrink-0">
        <div className="h-1.5 w-2/3 bg-primary mt-0.5" />
        <div className="h-0.5 w-1/2" style={{ backgroundColor: accent }} />
        <div className="w-full border-t border-primary my-0.5" />
        <div className="w-full space-y-1">
          <div className="h-0.5 w-1/3" style={{ backgroundColor: accent }} />
          <div className="h-0.5 w-full bg-outline" />
          <div className="h-0.5 w-5/6 bg-outline" />
          <div className="h-0.5 w-1/3 mt-1" style={{ backgroundColor: accent }} />
          <div className="h-0.5 w-full bg-outline" />
        </div>
      </div>
    );
  }

  if (layoutType === 'technical-grid') {
    return (
      <div className="w-14 h-18 border border-outline bg-white p-1.5 flex flex-col gap-1 shrink-0">
        <div className="border border-primary p-1 space-y-0.5">
          <div className="h-1.5 w-3/4 bg-primary" />
          <div className="h-0.5 w-1/2 bg-text-secondary/50" />
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          <div className="w-2 h-1.5" style={{ backgroundColor: accent }} />
          <div className="h-0.5 flex-1 bg-primary" />
        </div>
        <div className="h-0.5 w-full bg-outline" />
        <div className="grid grid-cols-2 gap-1 mt-0.5">
          <div className="h-2.5 border border-outline bg-surface-muted" />
          <div className="h-2.5 border border-outline bg-surface-muted" />
        </div>
      </div>
    );
  }

  // two-column-rail (Swiss Grid)
  return (
    <div className="w-14 h-18 border border-outline bg-white p-1.5 flex flex-col gap-1 shrink-0">
      <div className="pb-1 border-b border-primary space-y-0.5">
        <div className="h-1.5 w-3/4 bg-primary" />
        <div className="h-0.5 w-1/2 bg-text-secondary/50" />
      </div>
      <div className="grid grid-cols-[28%_1fr] gap-1 mt-0.5">
        <div className="h-1 w-full" style={{ backgroundColor: accent }} />
        <div className="space-y-0.5">
          <div className="h-0.5 w-full bg-outline" />
          <div className="h-0.5 w-4/5 bg-outline" />
        </div>
      </div>
      <div className="grid grid-cols-[28%_1fr] gap-1 mt-0.5">
        <div className="h-1 w-full" style={{ backgroundColor: accent }} />
        <div className="space-y-0.5">
          <div className="h-0.5 w-full bg-outline" />
          <div className="h-0.5 w-3/4 bg-outline" />
        </div>
      </div>
    </div>
  );
};

export const ThemeDrawer: React.FC<ThemeDrawerProps> = ({
  inline = false,
  isOpen = false,
  onClose,
}) => {
  const { t, uiLocale } = useTranslation();
  const customization = useResumeStore((s) => s.customization);
  const updateCustomization = useResumeStore((s) => s.updateCustomization);
  const setThemeColorSlot = useResumeStore((s) => s.setThemeColorSlot);
  const resetThemeColorSlots = useResumeStore((s) => s.resetThemeColorSlots);

  const activeTheme = getThemeById(customization.themeId);
  const activeColorSlots = activeTheme.manifest.colorSlots ?? [];
  const hasSlotOverrides =
    Object.keys(customization.themeColors?.[activeTheme.manifest.id] ?? {}).length > 0;

  const handleSelectTheme = (manifest: ThemeManifest) => {
    updateCustomization({
      themeId: manifest.id,
      accentColor: manifest.defaultAccent,
      photoShape: manifest.defaultPhotoShape,
      showSectionNumbers: manifest.defaultShowSectionNumbers,
      density: manifest.defaultDensity,
    });
  };

  if (!inline && !isOpen) return null;

  const content = (
    <div className="flex flex-col h-full bg-surface">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-outline flex items-start justify-between gap-3 shrink-0">
        <div>
          <h2 className="font-headline text-headline-md font-semibold text-on-surface">
            {t('ui.themes.title')}
          </h2>
          <p className="text-body-sm text-text-secondary mt-0.5">
            {t('ui.themes.subtitle')}
          </p>
        </div>
        {!inline && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t('ui.themes.close')}
            className="w-8 h-8 inline-flex items-center justify-center border border-outline rounded text-text-secondary hover:text-on-surface hover:border-outline-strong cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Theme List */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-text-secondary">
              {t('ui.themes.availableThemes')}
            </span>
            <span className="font-mono text-mono-sm text-text-secondary">
              {themes.length}
            </span>
          </div>

          <div className="space-y-2">
            {themes.map((theme) => {
              const isActive = theme.manifest.id === customization.themeId;
              return (
                <button
                  key={theme.manifest.id}
                  type="button"
                  onClick={() => handleSelectTheme(theme.manifest)}
                  className={`w-full p-3 text-left border rounded flex items-start gap-3 transition-colors duration-100 cursor-pointer ${
                    isActive
                      ? 'border-outline-strong bg-surface-muted/70'
                      : 'border-outline bg-surface hover:border-outline-strong/60 hover:bg-surface-muted/40'
                  }`}
                >
                  <ThemeThumbnail
                    layoutType={theme.manifest.layoutType}
                    accent={
                      isActive
                        ? customization.accentColor
                        : theme.manifest.defaultAccent
                    }
                    sidebarBg={
                      theme.manifest.layoutType === 'sidebar'
                        ? resolveThemeColor(
                            theme.manifest,
                            customization,
                            'sidebarBg',
                            '#161920',
                          )
                        : undefined
                    }
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-headline text-headline-sm font-semibold text-on-surface flex items-center gap-1.5">
                        {isActive && (
                          <span className="inline-block w-2 h-2 bg-accent shrink-0" />
                        )}
                        <span>{theme.manifest.name}</span>
                      </span>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-primary text-on-primary rounded-xs font-mono text-mono-sm">
                          <Check className="w-3 h-3" />
                          <span>{t('ui.themes.active')}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-body-sm text-text-secondary mt-1 line-clamp-2">
                      {theme.manifest.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-mono-sm text-text-secondary">
                      <span>
                        {t('ui.themes.by')} {theme.manifest.author}
                      </span>
                      {theme.manifest.supportsPhoto && (
                        <span className="px-1.5 py-0.5 bg-surface border border-outline rounded-xs">
                          {t('ui.themes.supportsPhoto')}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Customizer Controls */}
        <div className="pt-4 border-t border-outline space-y-4">
          {/* Paper Format */}
          <div className="space-y-1.5">
            <span className="font-label text-label-sm font-medium text-text-secondary">
              {t('ui.themes.paperSize')}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'a4', label: t('ui.themes.paperA4') },
                  { id: 'letter', label: t('ui.themes.paperLetter') },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateCustomization({ paperSize: opt.id })}
                  className={`h-9 px-2.5 border rounded text-label-sm font-medium transition-colors duration-100 cursor-pointer ${
                    customization.paperSize === opt.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Density */}
          <div className="space-y-1.5">
            <span className="font-label text-label-sm font-medium text-text-secondary">
              {t('ui.themes.density')}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'compact', label: t('ui.themes.densityCompact') },
                  { id: 'standard', label: t('ui.themes.densityStandard') },
                  { id: 'comfortable', label: t('ui.themes.densityComfortable') },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateCustomization({ density: opt.id })}
                  className={`h-9 px-2 border rounded text-label-sm font-medium transition-colors duration-100 cursor-pointer ${
                    customization.density === opt.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Text Size */}
          <div className="space-y-1.5">
            <span className="font-label text-label-sm font-medium text-text-secondary">
              {t('ui.themes.fontScale')}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'sm', label: t('ui.themes.scaleSm') },
                  { id: 'md', label: t('ui.themes.scaleMd') },
                  { id: 'lg', label: t('ui.themes.scaleLg') },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateCustomization({ fontScale: opt.id })}
                  className={`h-9 px-2 border rounded text-label-sm font-medium transition-colors duration-100 cursor-pointer ${
                    customization.fontScale === opt.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Accent Color */}
          <div className="space-y-1.5">
            <span className="font-label text-label-sm font-medium text-text-secondary">
              {t('ui.themes.accentColor')}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {activeTheme.manifest.accentPresets.map((preset) => {
                const selected =
                  customization.accentColor.toLowerCase() ===
                  preset.value.toLowerCase();
                return (
                  <button
                    key={preset.value}
                    type="button"
                    title={preset.label}
                    onClick={() => updateCustomization({ accentColor: preset.value })}
                    className={`h-9 px-2.5 border rounded inline-flex items-center gap-2 text-label-sm cursor-pointer ${
                      selected
                        ? 'border-outline-strong bg-surface-muted font-medium'
                        : 'border-outline bg-surface hover:border-outline-strong'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 border border-black/15 rounded-xs shrink-0"
                      style={{ backgroundColor: preset.value }}
                    />
                    <span className="text-on-surface">{preset.label}</span>
                  </button>
                );
              })}

              <label className="h-9 px-2.5 border border-outline rounded bg-surface hover:border-outline-strong inline-flex items-center gap-2 text-label-sm cursor-pointer">
                <input
                  type="color"
                  value={customization.accentColor}
                  onChange={(e) => updateCustomization({ accentColor: e.target.value })}
                  className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                />
                <span>{t('ui.themes.customColor')}</span>
              </label>
            </div>
          </div>

          {/* Theme-declared Additional Color Slots */}
          {activeColorSlots.map((slot) => {
            const currentValue = resolveThemeColor(
              activeTheme.manifest,
              customization,
              slot.key,
              slot.defaultValue,
            );
            const slotLabel = slot.labels?.[uiLocale] ?? slot.label;

            return (
              <div key={slot.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm font-medium text-text-secondary">
                    {slotLabel}
                  </span>
                  {hasSlotOverrides && (
                    <button
                      type="button"
                      onClick={() => resetThemeColorSlots(activeTheme.manifest.id)}
                      className="inline-flex items-center gap-1 text-label-sm text-text-secondary hover:text-on-surface cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t('ui.themes.resetColors')}</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(slot.presets ?? []).map((preset) => {
                    const selected =
                      currentValue.toLowerCase() === preset.value.toLowerCase();
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        title={preset.label}
                        onClick={() =>
                          setThemeColorSlot(
                            activeTheme.manifest.id,
                            slot.key,
                            preset.value,
                          )
                        }
                        className={`h-9 px-2.5 border rounded inline-flex items-center gap-2 text-label-sm cursor-pointer ${
                          selected
                            ? 'border-outline-strong bg-surface-muted font-medium'
                            : 'border-outline bg-surface hover:border-outline-strong'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 border border-black/15 rounded-xs shrink-0"
                          style={{ backgroundColor: preset.value }}
                        />
                        <span className="text-on-surface">{preset.label}</span>
                      </button>
                    );
                  })}

                  <label className="h-9 px-2.5 border border-outline rounded bg-surface hover:border-outline-strong inline-flex items-center gap-2 text-label-sm cursor-pointer">
                    <input
                      type="color"
                      value={currentValue}
                      onChange={(e) =>
                        setThemeColorSlot(
                          activeTheme.manifest.id,
                          slot.key,
                          e.target.value,
                        )
                      }
                      className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                    />
                    <span>{t('ui.themes.customColor')}</span>
                  </label>
                </div>
              </div>
            );
          })}

          {/* Section Numbers */}
          <div className="space-y-1.5">
            <span className="font-label text-label-sm font-medium text-text-secondary">
              {t('ui.themes.sectionNumbers')}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateCustomization({ showSectionNumbers: true })}
                className={`h-9 border rounded text-label-sm font-medium cursor-pointer ${
                  customization.showSectionNumbers
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
                }`}
              >
                {t('ui.themes.show')}
              </button>
              <button
                type="button"
                onClick={() => updateCustomization({ showSectionNumbers: false })}
                className={`h-9 border rounded text-label-sm font-medium cursor-pointer ${
                  !customization.showSectionNumbers
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
                }`}
              >
                {t('ui.themes.hide')}
              </button>
            </div>
          </div>

          {/* Profile Photo Options */}
          {activeTheme.manifest.supportsPhoto && (
            <div className="space-y-2">
              <span className="font-label text-label-sm font-medium text-text-secondary">
                {t('ui.themes.profilePhoto')}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateCustomization({ showPhoto: true })}
                  className={`h-9 border rounded text-label-sm font-medium cursor-pointer ${
                    customization.showPhoto
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
                  }`}
                >
                  {t('ui.themes.show')}
                </button>
                <button
                  type="button"
                  onClick={() => updateCustomization({ showPhoto: false })}
                  className={`h-9 border rounded text-label-sm font-medium cursor-pointer ${
                    !customization.showPhoto
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
                  }`}
                >
                  {t('ui.themes.hide')}
                </button>
              </div>

              {customization.showPhoto && (
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'square', label: t('ui.themes.photoSquare') },
                      { id: 'rounded', label: t('ui.themes.photoRounded') },
                      { id: 'circle', label: t('ui.themes.photoCircle') },
                    ] as const
                  ).map((shape) => (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() => updateCustomization({ photoShape: shape.id })}
                      className={`h-9 border rounded text-label-sm font-medium cursor-pointer ${
                        customization.photoShape === shape.id
                          ? 'bg-surface-muted text-on-surface border-outline-strong font-semibold'
                          : 'bg-surface text-text-secondary border-outline hover:border-outline-strong'
                      }`}
                    >
                      {shape.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (inline) {
    return <div data-no-print className="w-full">{content}</div>;
  }

  return (
    <div
      data-no-print
      className="fixed inset-0 z-40 flex justify-end bg-primary/35"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] h-full border-l border-outline-strong bg-surface"
        onClick={(e) => e.stopPropagation()}
      >
        {content}
      </div>
    </div>
  );
};
