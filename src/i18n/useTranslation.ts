import { useCallback } from 'react';
import { useResumeStore } from '../core/store/useResumeStore';
import { availableLocales, getLocaleDictionary, translate } from './registry';

export function useTranslation() {
  const uiLocale = useResumeStore((s) => s.uiLocale);
  const setUiLocale = useResumeStore((s) => s.setUiLocale);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) =>
      translate(uiLocale, key, params),
    [uiLocale],
  );

  const localeMeta = getLocaleDictionary(uiLocale).meta;

  return {
    uiLocale,
    setUiLocale,
    localeMeta,
    availableLocales,
    t,
  };
}
