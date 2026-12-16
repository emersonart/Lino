import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { themes, getThemeById } from '../themes/registry';
import { DEFAULT_CUSTOMIZATION, getSampleResume } from '../core/data/sampleResumes';
import { getPresentLabel, getResumeHeading } from '../i18n/registry';
import { formatDateRange } from '../core/utils/dateFormat';

describe('Theme Registry & Rendering', () => {
  it('auto-discovers at least 4 distinct built-in themes', () => {
    expect(themes.length).toBeGreaterThanOrEqual(4);
    const ids = new Set(themes.map((t) => t.manifest.id));
    expect(ids.size).toBe(themes.length);
    expect(ids.has('swiss-grid')).toBe(true);
    expect(ids.has('atlas-sidebar')).toBe(true);
    expect(ids.has('editorial-classic')).toBe(true);
    expect(ids.has('rams-mono')).toBe(true);
  });

  it('validates manifest metadata on every theme', () => {
    for (const theme of themes) {
      expect(theme.manifest.name.length).toBeGreaterThan(0);
      expect(theme.manifest.description.length).toBeGreaterThan(0);
      expect(theme.manifest.accentPresets.length).toBeGreaterThan(0);
      expect(typeof theme.Component).toBe('function');
    }
  });

  it('renders every theme cleanly both without photo and with photo', () => {
    const baseResume = getSampleResume('en');
    const photoDataUrl =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

    for (const theme of themes) {
      const Component = theme.Component;

      // Without photo
      const noPhotoRes = render(
        React.createElement(Component, {
          resume: baseResume,
          customization: { ...DEFAULT_CUSTOMIZATION, themeId: theme.manifest.id, showPhoto: false },
          getHeading: (id) => getResumeHeading('en', id, {}, []),
          formatRange: (s, e, c) => formatDateRange(s, e, c, 'yyyy', getPresentLabel('en')),
          visibleSections: baseResume.sectionOrder,
        }),
      );
      expect(noPhotoRes.container.textContent).toContain('Clara Lindqvist');
      expect(noPhotoRes.container.querySelectorAll('img')).toHaveLength(0);
      noPhotoRes.unmount();

      // With photo
      const withPhotoResume = {
        ...baseResume,
        contact: { ...baseResume.contact, photo: { dataUrl: photoDataUrl, alt: 'Clara' } },
      };
      const withPhotoRes = render(
        React.createElement(Component, {
          resume: withPhotoResume,
          customization: { ...DEFAULT_CUSTOMIZATION, themeId: theme.manifest.id, showPhoto: true },
          getHeading: (id) => getResumeHeading('en', id, {}, []),
          formatRange: (s, e, c) => formatDateRange(s, e, c, 'yyyy', getPresentLabel('en')),
          visibleSections: withPhotoResume.sectionOrder,
        }),
      );
      expect(withPhotoRes.container.querySelectorAll('img')).toHaveLength(1);
      withPhotoRes.unmount();
    }
  });

  it('falls back to the first theme when requesting an unknown id', () => {
    expect(getThemeById('non-existent-theme').manifest.id).toBe(themes[0].manifest.id);
  });
});
