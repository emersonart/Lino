import {
  isCustomSectionId,
  type DensityOption,
  type FontScaleOption,
  type PhotoShapeOption,
  type ResumeDocument,
  type SectionId,
  type ThemeCustomization,
} from '../core/types/resume';
import type { ThemeManifest } from './types';

export const PAPER_DIMENSIONS = {
  a4: { widthMm: 210, heightMm: 297, widthPx: 794, minHeightPx: 1123 },
  letter: { widthMm: 215.9, heightMm: 279.4, widthPx: 816, minHeightPx: 1056 },
} as const;

export function getDensityMetrics(density: DensityOption) {
  switch (density) {
    case 'compact':
      return {
        pagePadding: '28px 34px',
        sectionGap: '14px',
        itemGap: '8px',
        lineHeight: 1.38,
      };
    case 'comfortable':
      return {
        pagePadding: '46px 50px',
        sectionGap: '24px',
        itemGap: '14px',
        lineHeight: 1.54,
      };
    case 'standard':
    default:
      return {
        pagePadding: '38px 42px',
        sectionGap: '18px',
        itemGap: '11px',
        lineHeight: 1.46,
      };
  }
}

export function getFontScaleFactor(scale: FontScaleOption): number {
  switch (scale) {
    case 'sm':
      return 0.92;
    case 'lg':
      return 1.08;
    case 'md':
    default:
      return 1;
  }
}

export function getPhotoBorderRadius(shape: PhotoShapeOption): string {
  switch (shape) {
    case 'circle':
      return '9999px';
    case 'rounded':
      return '6px';
    case 'square':
    default:
      return '2px';
  }
}

export function formatUrlDisplay(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
}

export function hasRenderablePhoto(
  resume: ResumeDocument,
  customization: ThemeCustomization,
): boolean {
  return Boolean(customization.showPhoto && resume.contact.photo?.dataUrl);
}

export function hasSectionContent(resume: ResumeDocument, sectionId: SectionId): boolean {
  if (sectionId === 'contact') {
    const c = resume.contact;
    return Boolean(
      c.fullName.trim() ||
        c.headline.trim() ||
        c.email.trim() ||
        c.phone.trim() ||
        c.location.trim() ||
        c.links.length > 0,
    );
  }

  if (isCustomSectionId(sectionId)) {
    const custom = resume.customSections.find((item) => item.id === sectionId);
    return Boolean(
      custom &&
        custom.items.some(
          (item) =>
            item.title.trim() ||
            item.subtitle.trim() ||
            item.period.trim() ||
            item.description.trim(),
        ),
    );
  }

  switch (sectionId) {
    case 'summary':
      return Boolean(resume.sections.summary.text.trim());
    case 'experience':
      return resume.sections.experience.length > 0;
    case 'projects':
      return resume.sections.projects.length > 0;
    case 'skills':
      return resume.sections.skills.length > 0;
    case 'education':
      return resume.sections.education.length > 0;
    case 'courses':
      return resume.sections.courses.length > 0;
    case 'languages':
      return resume.sections.languages.length > 0;
    case 'additional':
      return Boolean(
        resume.sections.additional.text.trim() ||
          resume.sections.additional.items.length > 0,
      );
    default:
      return false;
  }
}

export function getRenderableBodySections(
  resume: ResumeDocument,
  visibleSections: SectionId[],
): SectionId[] {
  return visibleSections.filter(
    (id) => id !== 'contact' && hasSectionContent(resume, id),
  );
}

export function resolveThemeColor(
  manifest: Pick<ThemeManifest, 'id' | 'colorSlots'>,
  customization: ThemeCustomization,
  slotKey: string,
  fallback: string,
): string {
  const override = customization.themeColors?.[manifest.id]?.[slotKey];
  if (override) return override;
  const slot = manifest.colorSlots?.find((s) => s.key === slotKey);
  return slot?.defaultValue ?? fallback;
}

export function isLightColor(hex: string): boolean {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return false;

  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.45;
}
