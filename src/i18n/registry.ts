import type { CustomSection, SectionId } from '../core/types/resume';
import { isCustomSectionId } from '../core/types/resume';

export interface LocaleMeta {
  code: string;
  shortCode: string;
  name: string;
  nativeName: string;
}

export interface LocaleDictionary {
  meta: LocaleMeta;
  ui: Record<string, unknown>;
  resume: {
    present: string;
    sections: Record<string, string>;
  };
}

interface GlobModule {
  default: LocaleDictionary;
}

// Auto-discover all locale JSON files dropped into src/i18n/locales/
const localeModules = import.meta.glob<GlobModule>('./locales/*.json', {
  eager: true,
});

const localeMap = new Map<string, LocaleDictionary>();

for (const mod of Object.values(localeModules)) {
  const dict = mod.default;
  if (dict?.meta?.code) {
    localeMap.set(dict.meta.code, dict);
  }
}

const PREFERRED_ORDER = ['en', 'pt-BR', 'es'];

export const availableLocales: LocaleMeta[] = Array.from(localeMap.values())
  .map((entry) => entry.meta)
  .sort((a, b) => {
    const ia = PREFERRED_ORDER.indexOf(a.code);
    const ib = PREFERRED_ORDER.indexOf(b.code);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.name.localeCompare(b.name);
  });

export function getLocaleDictionary(code: string): LocaleDictionary {
  return (
    localeMap.get(code) ??
    localeMap.get('en') ??
    Array.from(localeMap.values())[0]
  );
}

function resolvePath(obj: unknown, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (!current || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : undefined;
}

export function translate(
  localeCode: string,
  key: string,
  params?: Record<string, string | number>,
): string {
  const primary = getLocaleDictionary(localeCode);
  const fallback = getLocaleDictionary('en');

  let value =
    resolvePath(primary, key) ?? resolvePath(fallback, key) ?? key;

  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      value = value.replaceAll(`{${paramKey}}`, String(paramValue));
    }
  }

  return value;
}

export function getResumeHeading(
  resumeLocale: string,
  sectionId: SectionId,
  headingOverrides: Partial<Record<SectionId, string>>,
  customSections: CustomSection[],
): string {
  const override = headingOverrides[sectionId]?.trim();
  if (override) return override;

  if (isCustomSectionId(sectionId)) {
    const custom = customSections.find((item) => item.id === sectionId);
    return custom?.title?.trim() || 'Section';
  }

  const dict = getLocaleDictionary(resumeLocale);
  const fallback = getLocaleDictionary('en');
  return dict.resume.sections[sectionId] ?? fallback.resume.sections[sectionId] ?? sectionId;
}

export function getPresentLabel(resumeLocale: string, customPresentLabel?: string): string {
  if (customPresentLabel?.trim()) return customPresentLabel.trim();
  const dict = getLocaleDictionary(resumeLocale);
  return dict.resume.present;
}
