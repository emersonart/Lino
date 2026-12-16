import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { themes, getThemeById } from '../themes/registry';
import { isLightColor, resolveThemeColor } from '../themes/shared';
import { useResumeStore } from '../core/store/useResumeStore';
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
      expect(noPhotoRes.container.textContent).toContain('John Doe');
      expect(noPhotoRes.container.querySelectorAll('img')).toHaveLength(0);
      noPhotoRes.unmount();

      // With photo
      const withPhotoResume = {
        ...baseResume,
        contact: { ...baseResume.contact, photo: { dataUrl: photoDataUrl, alt: 'John Doe' } },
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

  it('supports declarative colorSlots with luminance contrast adaptation and store reset', () => {
    expect(isLightColor('#161920')).toBe(false);
    expect(isLightColor('#F2F4F7')).toBe(true);
    expect(isLightColor('#FFF')).toBe(true);

    const atlas = getThemeById('atlas-sidebar');
    expect(atlas.manifest.colorSlots?.[0]?.key).toBe('sidebarBg');

    const store = useResumeStore.getState();
    store.setThemeColorSlot('atlas-sidebar', 'sidebarBg', '#F2F4F7');

    const updatedCustomization = useResumeStore.getState().customization;
    expect(
      resolveThemeColor(atlas.manifest, updatedCustomization, 'sidebarBg', '#161920'),
    ).toBe('#F2F4F7');

    const baseResume = getSampleResume('en');
    const rendered = render(
      React.createElement(atlas.Component, {
        resume: baseResume,
        customization: { ...updatedCustomization, themeId: 'atlas-sidebar' },
        getHeading: (id) => getResumeHeading('en', id, {}, []),
        formatRange: (s, e, c) => formatDateRange(s, e, c, 'yyyy', getPresentLabel('en')),
        visibleSections: baseResume.sectionOrder,
      }),
    );
    const aside = rendered.container.querySelector('aside');
    expect(aside).not.toBeNull();
    // Light Mist background flips sidebar text from white to dark ink (#0F1115 -> rgb(15, 17, 21))
    expect(aside?.style.color).toBe('rgb(15, 17, 21)');
    rendered.unmount();

    store.resetThemeColorSlots('atlas-sidebar');
    expect(
      resolveThemeColor(
        atlas.manifest,
        useResumeStore.getState().customization,
        'sidebarBg',
        '#161920',
      ),
    ).toBe('#161920');
  });
});
