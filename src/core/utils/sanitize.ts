import type {
  LinoProjectFile,
  ResumeDocument,
  ThemeCustomization,
} from '../types/resume';

export const MAX_PHOTO_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PHOTO_DATA_URL_LENGTH = 7_000_000;
export const MAX_IMPORT_FILE_BYTES = 25 * 1024 * 1024; // 25 MB

const SAFE_IMAGE_DATA_URL_RE =
  /^data:image\/(png|jpe?g|webp);base64,[a-zA-Z0-9+/=]+$/i;
const SAFE_HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function isSafeImageDataUrl(url: unknown): url is string {
  return (
    typeof url === 'string' &&
    url.length > 0 &&
    url.length <= MAX_PHOTO_DATA_URL_LENGTH &&
    SAFE_IMAGE_DATA_URL_RE.test(url)
  );
}

export function isSafeHexColor(value: unknown): value is string {
  return typeof value === 'string' && SAFE_HEX_COLOR_RE.test(value.trim());
}

export function isSafeObjectKey(key: unknown): key is string {
  return typeof key === 'string' && key.length > 0 && !FORBIDDEN_KEYS.has(key);
}

export function sanitizeThemeColors(
  raw: unknown,
): Record<string, Record<string, string>> {
  const result: Record<string, Record<string, string>> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return result;
  }

  for (const [themeId, slots] of Object.entries(raw as Record<string, unknown>)) {
    if (!isSafeObjectKey(themeId)) continue;
    if (!slots || typeof slots !== 'object' || Array.isArray(slots)) continue;

    const cleanSlots: Record<string, string> = {};
    for (const [slotKey, colorVal] of Object.entries(
      slots as Record<string, unknown>,
    )) {
      if (!isSafeObjectKey(slotKey)) continue;
      if (isSafeHexColor(colorVal)) {
        cleanSlots[slotKey] = colorVal.trim();
      }
    }

    if (Object.keys(cleanSlots).length > 0) {
      result[themeId] = cleanSlots;
    }
  }

  return result;
}

export function sanitizeImportedProject(
  input: unknown,
  defaultCustomization: ThemeCustomization,
): LinoProjectFile | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return null;
  }

  const candidate = input as Partial<LinoProjectFile>;
  if (
    candidate.format !== 'lino-resume' ||
    candidate.version !== 1 ||
    !candidate.resume ||
    typeof candidate.resume !== 'object' ||
    Array.isArray(candidate.resume) ||
    !Array.isArray(candidate.resume.sectionOrder)
  ) {
    return null;
  }

  const clonedResume = structuredClone(candidate.resume) as ResumeDocument;

  if (clonedResume.contact?.photo) {
    const rawUrl = clonedResume.contact.photo.dataUrl;
    if (!isSafeImageDataUrl(rawUrl)) {
      clonedResume.contact.photo = null;
    }
  }

  const rawCustom = (candidate.customization ?? {}) as Partial<ThemeCustomization>;
  const safeCustomization: ThemeCustomization = {
    ...defaultCustomization,
    ...rawCustom,
    accentColor: isSafeHexColor(rawCustom.accentColor)
      ? rawCustom.accentColor.trim()
      : defaultCustomization.accentColor,
    themeColors: sanitizeThemeColors(rawCustom.themeColors),
  };

  return {
    format: 'lino-resume',
    version: 1,
    exportedAt:
      typeof candidate.exportedAt === 'string'
        ? candidate.exportedAt
        : new Date().toISOString(),
    resume: clonedResume,
    customization: safeCustomization,
  };
}
