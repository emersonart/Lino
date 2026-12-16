import React from 'react';
import { isCustomSectionId, type SectionId } from '../../core/types/resume';
import manifest from './manifest.json';
import {
  formatUrlDisplay,
  getDensityMetrics,
  getFontScaleFactor,
  getPhotoBorderRadius,
  getRenderableBodySections,
  hasRenderablePhoto,
  resolveThemeColor,
} from '../shared';
import type { ThemeManifest, ThemeRenderProps } from '../types';

export const SwissGridLayout: React.FC<ThemeRenderProps> = ({
  resume,
  customization,
  getHeading,
  formatRange,
  visibleSections,
}) => {
  const density = getDensityMetrics(customization.density);
  const scale = getFontScaleFactor(customization.fontScale);
  const accent = customization.accentColor;
  const ruleColor = resolveThemeColor(
    manifest as ThemeManifest,
    customization,
    'ruleColor',
    '#0F1115',
  );
  const showPhoto = hasRenderablePhoto(resume, customization);
  const bodySections = getRenderableBodySections(resume, visibleSections);
  const { contact, sections } = resume;

  const fs = (px: number) => `${(px * scale).toFixed(2)}px`;

  const renderSectionBody = (sectionId: SectionId) => {
    if (isCustomSectionId(sectionId)) {
      const custom = resume.customSections.find((item) => item.id === sectionId);
      if (!custom) return null;
      return (
        <div className="flex flex-col" style={{ gap: density.itemGap }}>
          {custom.items.map((item) => (
            <div key={item.id} data-print-avoid-break>
              <div className="flex items-baseline justify-between gap-3">
                <h3
                  className="font-semibold text-[#0F1115]"
                  style={{ fontSize: fs(12.5) }}
                >
                  {item.title}
                </h3>
                {item.period && (
                  <span
                    className="font-mono text-[#525866] shrink-0"
                    style={{ fontSize: fs(10.5) }}
                  >
                    {item.period}
                  </span>
                )}
              </div>
              {item.subtitle && (
                <div className="text-[#525866]" style={{ fontSize: fs(11.5) }}>
                  {item.subtitle}
                </div>
              )}
              {item.description && (
                <p
                  className="text-[#1F242D] mt-1 whitespace-pre-line"
                  style={{ fontSize: fs(11.5), lineHeight: density.lineHeight }}
                >
                  {item.description}
                </p>
              )}
            </div>
          ))}
        </div>
      );
    }

    switch (sectionId) {
      case 'summary':
        return (
          <p
            className="text-[#1F242D] whitespace-pre-line"
            style={{ fontSize: fs(12), lineHeight: density.lineHeight }}
          >
            {sections.summary.text}
          </p>
        );

      case 'experience':
        return (
          <div className="flex flex-col" style={{ gap: density.itemGap }}>
            {sections.experience.map((exp) => (
              <div key={exp.id} data-print-avoid-break>
                <div className="flex items-baseline justify-between gap-3">
                  <h3
                    className="font-semibold text-[#0F1115]"
                    style={{ fontSize: fs(12.5) }}
                  >
                    {exp.role}
                  </h3>
                  <span
                    className="font-mono text-[#525866] shrink-0"
                    style={{ fontSize: fs(10.5) }}
                  >
                    {formatRange(exp.startDate, exp.endDate, exp.current)}
                  </span>
                </div>
                <div
                  className="font-medium text-[#525866]"
                  style={{ fontSize: fs(11.5) }}
                >
                  {[exp.organization, exp.location].filter(Boolean).join(' · ')}
                </div>
                {exp.highlights.length > 0 && (
                  <ul
                    className="mt-1.5 space-y-1 text-[#1F242D]"
                    style={{ fontSize: fs(11.5), lineHeight: density.lineHeight }}
                  >
                    {exp.highlights.map((h, i) => (
                      <li key={i} className="flex gap-2">
                        <span style={{ color: accent }} className="font-mono select-none">
                          —
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        );

      case 'projects':
        return (
          <div className="flex flex-col" style={{ gap: density.itemGap }}>
            {sections.projects.map((proj) => (
              <div key={proj.id} data-print-avoid-break>
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <h3
                      className="font-semibold text-[#0F1115]"
                      style={{ fontSize: fs(12.5) }}
                    >
                      {proj.name}
                    </h3>
                    {proj.role && (
                      <span className="text-[#525866]" style={{ fontSize: fs(11) }}>
                        · {proj.role}
                      </span>
                    )}
                  </div>
                  {proj.period && (
                    <span
                      className="font-mono text-[#525866] shrink-0"
                      style={{ fontSize: fs(10.5) }}
                    >
                      {proj.period}
                    </span>
                  )}
                </div>
                {proj.url && (
                  <div
                    className="font-mono text-[#525866]"
                    style={{ fontSize: fs(10.5) }}
                  >
                    {formatUrlDisplay(proj.url)}
                  </div>
                )}
                {proj.description && (
                  <p
                    className="mt-1 text-[#1F242D]"
                    style={{ fontSize: fs(11.5), lineHeight: density.lineHeight }}
                  >
                    {proj.description}
                  </p>
                )}
                {proj.highlights.length > 0 && (
                  <ul
                    className="mt-1 space-y-0.5 text-[#1F242D]"
                    style={{ fontSize: fs(11.2), lineHeight: density.lineHeight }}
                  >
                    {proj.highlights.map((h, i) => (
                      <li key={i} className="flex gap-2">
                        <span style={{ color: accent }} className="font-mono">
                          —
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        );

      case 'skills':
        return (
          <div className="grid grid-cols-1 gap-2">
            {sections.skills.map((grp) => (
              <div key={grp.id} data-print-avoid-break className="flex flex-col sm:flex-row sm:gap-3">
                {grp.category && (
                  <span
                    className="font-semibold text-[#0F1115] min-w-[130px] shrink-0"
                    style={{ fontSize: fs(11.5) }}
                  >
                    {grp.category}
                  </span>
                )}
                <span
                  className="text-[#1F242D]"
                  style={{ fontSize: fs(11.5), lineHeight: density.lineHeight }}
                >
                  {grp.items.join(' · ')}
                </span>
              </div>
            ))}
          </div>
        );

      case 'education':
        return (
          <div className="flex flex-col" style={{ gap: density.itemGap }}>
            {sections.education.map((edu) => (
              <div key={edu.id} data-print-avoid-break>
                <div className="flex items-baseline justify-between gap-3">
                  <h3
                    className="font-semibold text-[#0F1115]"
                    style={{ fontSize: fs(12.5) }}
                  >
                    {edu.degree}
                  </h3>
                  <span
                    className="font-mono text-[#525866] shrink-0"
                    style={{ fontSize: fs(10.5) }}
                  >
                    {formatRange(edu.startDate, edu.endDate, false)}
                  </span>
                </div>
                <div className="text-[#525866]" style={{ fontSize: fs(11.5) }}>
                  {[edu.institution, edu.location].filter(Boolean).join(' · ')}
                </div>
                {edu.notes && (
                  <p
                    className="mt-1 text-[#1F242D]"
                    style={{ fontSize: fs(11.2), lineHeight: density.lineHeight }}
                  >
                    {edu.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        );

      case 'courses':
        return (
          <div className="flex flex-col gap-1.5">
            {sections.courses.map((course) => (
              <div
                key={course.id}
                data-print-avoid-break
                className="flex items-baseline justify-between gap-3"
              >
                <div>
                  <span className="font-medium text-[#0F1115]" style={{ fontSize: fs(11.5) }}>
                    {course.title}
                  </span>
                  {course.issuer && (
                    <span className="text-[#525866]" style={{ fontSize: fs(11.2) }}>
                      {' '}
                      — {course.issuer}
                    </span>
                  )}
                </div>
                {course.date && (
                  <span className="font-mono text-[#525866] shrink-0" style={{ fontSize: fs(10.5) }}>
                    {course.date}
                  </span>
                )}
              </div>
            ))}
          </div>
        );

      case 'languages':
        return (
          <div className="flex flex-wrap gap-x-6 gap-y-1.5">
            {sections.languages.map((lang) => (
              <div key={lang.id} data-print-avoid-break className="flex items-baseline gap-2">
                <span className="font-semibold text-[#0F1115]" style={{ fontSize: fs(11.5) }}>
                  {lang.name}
                </span>
                {lang.proficiency && (
                  <span className="font-mono text-[#525866]" style={{ fontSize: fs(10.5) }}>
                    {lang.proficiency}
                  </span>
                )}
              </div>
            ))}
          </div>
        );

      case 'additional':
        return (
          <div className="space-y-1.5">
            {sections.additional.text && (
              <p
                className="text-[#1F242D] whitespace-pre-line"
                style={{ fontSize: fs(11.5), lineHeight: density.lineHeight }}
              >
                {sections.additional.text}
              </p>
            )}
            {sections.additional.items.length > 0 && (
              <ul
                className="space-y-1 text-[#1F242D]"
                style={{ fontSize: fs(11.5), lineHeight: density.lineHeight }}
              >
                {sections.additional.items.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span style={{ color: accent }} className="font-mono">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="bg-white text-[#0F1115] font-sans w-full h-full"
      style={{ padding: density.pagePadding }}
    >
      {/* Header */}
      <header
        className="pb-4 mb-5 border-b-2 flex items-start justify-between gap-6"
        style={{ borderBottomColor: ruleColor }}
      >
        <div className="min-w-0 flex-1">
          <h1
            className="font-bold tracking-tight text-[#0F1115]"
            style={{ fontSize: fs(26), lineHeight: 1.12 }}
          >
            {contact.fullName || 'Your Name'}
          </h1>
          {contact.headline && (
            <p
              className="mt-1 font-medium text-[#525866]"
              style={{ fontSize: fs(13.5), lineHeight: 1.3 }}
            >
              {contact.headline}
            </p>
          )}
          <div
            className="mt-3 pt-2.5 border-t border-[#D8DBE0] flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[#525866]"
            style={{ fontSize: fs(10.5) }}
          >
            {contact.email && <span>{contact.email}</span>}
            {contact.phone && <span>{contact.phone}</span>}
            {contact.location && <span>{contact.location}</span>}
            {contact.links.map((lnk) => (
              <span key={lnk.id} className="text-[#0F1115]">
                {lnk.label ? `${lnk.label}: ` : ''}
                {formatUrlDisplay(lnk.url)}
              </span>
            ))}
          </div>
        </div>

        {showPhoto && contact.photo && (
          <img
            src={contact.photo.dataUrl}
            alt={contact.photo.alt || contact.fullName || 'Profile'}
            className="w-20 h-20 object-cover border border-[#D8DBE0] shrink-0"
            style={{ borderRadius: getPhotoBorderRadius(customization.photoShape) }}
          />
        )}
      </header>

      {/* Two-Column Rail Body */}
      <div className="flex flex-col" style={{ gap: density.sectionGap }}>
        {bodySections.map((sectionId, index) => {
          const indexStr = String(index + 1).padStart(2, '0');
          return (
            <section
              key={sectionId}
              className="grid grid-cols-[150px_1fr] gap-5 pt-3 border-t border-[#E5E7EB] first:border-t-0 first:pt-0"
            >
              <div className="flex items-baseline gap-2 pr-2">
                {customization.showSectionNumbers && (
                  <span
                    className="font-mono font-medium shrink-0"
                    style={{ color: accent, fontSize: fs(10.5) }}
                  >
                    {indexStr}
                  </span>
                )}
                <h2
                  className="font-semibold uppercase tracking-wider text-[#0F1115]"
                  style={{ fontSize: fs(10.5), letterSpacing: '0.06em' }}
                >
                  {getHeading(sectionId)}
                </h2>
              </div>
              <div className="min-w-0">{renderSectionBody(sectionId)}</div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
