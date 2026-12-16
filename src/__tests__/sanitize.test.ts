import { describe, expect, it } from 'vitest';
import { DEFAULT_CUSTOMIZATION, getSampleResume } from '../core/data/sampleResumes';
import {
  isSafeHexColor,
  isSafeImageDataUrl,
  sanitizeImportedProject,
  sanitizeThemeColors,
} from '../core/utils/sanitize';

describe('Security Sanitization & Import Hardening', () => {
  it('accepts only PNG, JPEG, and WebP base64 data URLs and blocks SVG/XSS/remote URLs', () => {
    expect(
      isSafeImageDataUrl(
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      ),
    ).toBe(true);
    expect(isSafeImageDataUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg==')).toBe(true);
    expect(isSafeImageDataUrl('data:image/webp;base64,UklGRh4AAABXRUJQ')).toBe(true);

    expect(
      isSafeImageDataUrl(
        'data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9ImFsZXJ0KDEpIi8+',
      ),
    ).toBe(false);
    expect(isSafeImageDataUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeImageDataUrl('https://tracker.example.com/pixel.png')).toBe(false);
  });

  it('validates strict hex colors and strips prototype-pollution keys', () => {
    expect(isSafeHexColor('#D9381E')).toBe(true);
    expect(isSafeHexColor('#fff')).toBe(true);
    expect(isSafeHexColor('red; background: url(https://evil.example)')).toBe(false);

    const malicious = JSON.parse(
      '{"__proto__":{"sidebarBg":"#111111"},"atlas-sidebar":{"sidebarBg":"#132338","bad":"javascript:1"}}',
    );
    const cleaned = sanitizeThemeColors(malicious);

    expect(Object.keys(cleaned)).toEqual(['atlas-sidebar']);
    expect(cleaned['atlas-sidebar']).toEqual({ sidebarBg: '#132338' });
  });

  it('sanitizes imported .lino.json project files', () => {
    const resume = getSampleResume('en');
    resume.contact.photo = {
      dataUrl: 'data:image/svg+xml;base64,PHN2Zz48c2NyaXB0PmFsZXJ0KDEpPC9zY3JpcHQ+PC9zdmc+',
      alt: 'bad',
    };

    const payload = {
      format: 'lino-resume',
      version: 1,
      exportedAt: '2026-12-16T00:00:00.000Z',
      resume,
      customization: {
        ...DEFAULT_CUSTOMIZATION,
        accentColor: 'expression(alert(1))',
        themeColors: {
          'atlas-sidebar': { sidebarBg: '#F2F4F7', evil: 'url(x)' },
        },
      },
    };

    const sanitized = sanitizeImportedProject(payload, DEFAULT_CUSTOMIZATION);
    expect(sanitized).not.toBeNull();
    expect(sanitized?.resume.contact.photo).toBeNull();
    expect(sanitized?.customization.accentColor).toBe(
      DEFAULT_CUSTOMIZATION.accentColor,
    );
    expect(sanitized?.customization.themeColors).toEqual({
      'atlas-sidebar': { sidebarBg: '#F2F4F7' },
    });
  });
});
