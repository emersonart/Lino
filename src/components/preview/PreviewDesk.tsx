import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minus, Palette, Plus } from 'lucide-react';
import { useResumeStore } from '../../core/store/useResumeStore';
import { formatDateRange } from '../../core/utils/dateFormat';
import { getPresentLabel, getResumeHeading } from '../../i18n/registry';
import { useTranslation } from '../../i18n/useTranslation';
import { getThemeById } from '../../themes/registry';
import { PAPER_DIMENSIONS } from '../../themes/shared';
import type { SectionId } from '../../core/types/resume';

interface PreviewDeskProps {
  onOpenThemes: () => void;
}

export const PreviewDesk: React.FC<PreviewDeskProps> = ({ onOpenThemes }) => {
  const { t } = useTranslation();
  const resume = useResumeStore((s) => s.resume);
  const customization = useResumeStore((s) => s.customization);

  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const [fitMode, setFitMode] = useState(true);
  const [manualZoom, setManualZoom] = useState(0.85);
  const [fitScale, setFitScale] = useState(0.85);
  const [sheetHeight, setSheetHeight] = useState<number>(1123);

  const paper = PAPER_DIMENSIONS[customization.paperSize] ?? PAPER_DIMENSIONS.a4;
  const activeTheme = useMemo(
    () => getThemeById(customization.themeId),
    [customization.themeId],
  );

  // Measure desk width to compute responsive Fit scale
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = Math.max(240, el.clientWidth - 40);
      const nextFit = Math.min(1.05, availableWidth / paper.widthPx);
      setFitScale(Number(nextFit.toFixed(3)));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [paper.widthPx]);

  // Measure rendered sheet height so scaled wrapper occupies exact layout space
  useEffect(() => {
    const sheetEl = sheetRef.current;
    if (!sheetEl) return;

    const updateHeight = () => {
      setSheetHeight(Math.max(paper.minHeightPx, sheetEl.offsetHeight));
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(sheetEl);
    return () => observer.disconnect();
  }, [paper.minHeightPx, resume, customization]);

  const effectiveScale = fitMode ? fitScale : manualZoom;
  const zoomPercent = Math.round(effectiveScale * 100);

  const handleZoomStep = (delta: number) => {
    const base = fitMode ? fitScale : manualZoom;
    const next = Math.min(1.4, Math.max(0.35, Number((base + delta).toFixed(2))));
    setFitMode(false);
    setManualZoom(next);
  };

  const getHeading = useCallback(
    (sectionId: SectionId) =>
      getResumeHeading(
        resume.locale,
        sectionId,
        resume.headingOverrides,
        resume.customSections,
      ),
    [resume.locale, resume.headingOverrides, resume.customSections],
  );

  const formatRange = useCallback(
    (start?: string, end?: string, current?: boolean) =>
      formatDateRange(
        start,
        end,
        current,
        resume.dateFormat,
        getPresentLabel(resume.locale, resume.presentLabel),
      ),
    [resume.dateFormat, resume.locale, resume.presentLabel],
  );

  const visibleSections = useMemo(
    () => resume.sectionOrder.filter((id) => resume.sectionVisibility[id] ?? true),
    [resume.sectionOrder, resume.sectionVisibility],
  );

  const ThemeComponent = activeTheme.Component;

  return (
    <section className="flex-1 bg-surface-desk flex flex-col min-w-0 lg:h-[calc(100vh-56px)]">
      {/* Desk Toolbar */}
      <div
        data-no-print
        className="h-11 px-3 lg:px-5 border-b border-outline bg-surface flex items-center justify-between gap-2 shrink-0"
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onOpenThemes}
            className="inline-flex items-center gap-2 px-2.5 h-8 bg-surface text-on-surface border border-outline rounded text-label-sm font-medium hover:border-outline-strong hover:bg-surface-muted transition-colors duration-100 cursor-pointer truncate"
          >
            <span className="inline-block w-2 h-2 bg-accent shrink-0" />
            <Palette className="w-3.5 h-3.5 text-text-secondary shrink-0" />
            <span className="truncate">{activeTheme.manifest.name}</span>
          </button>

          <span className="hidden sm:inline-flex items-center px-2 h-6 bg-surface-muted border border-outline rounded-sm font-mono text-mono-sm text-text-secondary uppercase">
            {customization.paperSize === 'a4'
              ? `${t('ui.preview.a4')} · 210×297mm`
              : `${t('ui.preview.letter')} · 8.5×11in`}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setFitMode(true)}
            className={`px-2.5 h-8 border rounded font-mono text-mono-sm transition-colors duration-100 cursor-pointer ${
              fitMode
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="w-3 h-3" />
              <span>{t('ui.preview.fit')}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleZoomStep(-0.1)}
            aria-label={t('ui.preview.zoomOut')}
            className="w-8 h-8 inline-flex items-center justify-center bg-surface text-text-secondary border border-outline rounded hover:text-on-surface hover:border-outline-strong cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <span className="w-12 text-center font-mono text-mono-sm text-on-surface tabular-nums">
            {zoomPercent}%
          </span>

          <button
            type="button"
            onClick={() => handleZoomStep(0.1)}
            aria-label={t('ui.preview.zoomIn')}
            className="w-8 h-8 inline-flex items-center justify-center bg-surface text-text-secondary border border-outline rounded hover:text-on-surface hover:border-outline-strong cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Sheet Desk */}
      <div
        ref={containerRef}
        data-print-container
        className="flex-1 overflow-auto p-4 lg:p-6 flex justify-center items-start"
      >
        <div
          data-print-scale-wrapper
          style={{
            width: `${Math.round(paper.widthPx * effectiveScale)}px`,
            height: `${Math.round(sheetHeight * effectiveScale)}px`,
          }}
          className="relative shrink-0"
        >
          <div
            ref={sheetRef}
            data-print-sheet
            style={{
              width: `${paper.widthPx}px`,
              minHeight: `${paper.minHeightPx}px`,
              transform: `scale(${effectiveScale})`,
              transformOrigin: 'top left',
              boxShadow: 'var(--shadow-sheet)',
            }}
            className="bg-white overflow-hidden"
          >
            <ThemeComponent
              resume={resume}
              customization={customization}
              getHeading={getHeading}
              formatRange={formatRange}
              visibleSections={visibleSections}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
