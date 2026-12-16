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

export const EditorialClassicLayout: React.FC<ThemeRenderProps> = ({
  resume,
  customization,
  getHeading,
  formatRange,
  visibleSections,
}) => {
  const density = getDensityMetrics(customization.density);
  const scale = getFontScaleFactor(customization.fontScale);
  const accent = customization.accentColor;
  const headingColor = resolveThemeColor(
    manifest as ThemeManifest,
    customization,
    'headingColor',
    '#0F1115',
  );
  const showPhoto = hasRenderablePhoto(resume, customization);
  const bodySections = getRenderableBodySections(resume, visibleSections);
  const { contact, sections } = resume;

  const fs = (px: number) => `${(px * scale).toFixed(2)}px`;

  const contactItems = [
    contact.email,
    contact.phone,
    contact.location,
    ...contact.links.map((l) => (l.label ? `${l.label}: ${formatUrlDisplay(l.url)}` : formatUrlDisplay(l.url))),
  ].filter(Boolean);

  const renderSectionBody = (sectionId: SectionId) => {
    if (isCustomSectionId(sectionId)) {
      const custom = resume.customSections.find((item) => item.id === sectionId);
      if (!custom) return null;
      return (
        <div className="flex flex-col" style={{ gap: density.itemGap }}>
          {custom.items.map((item) => (
            <div key={item.id} data-print-avoid-break>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12.2) }}>
                  {item.title}
                </h3>
                {item.period && (
                  <span className="italic text-[#525866] shrink-0" style={{ fontSize: fs(11) }}>
                    {item.period}
                  </span>
                )}
              </div>
              {item.subtitle && (
                <div className="italic text-[#525866]" style={{ fontSize: fs(11.3) }}>
                  {item.subtitle}
                </div>
              )}
              {item.description && (
                <p
                  className="mt-1 text-[#1F242D] whitespace-pre-line"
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
            style={{ fontSize: fs(11.8), lineHeight: density.lineHeight }}
          >
            {sections.summary.text}
          </p>
        );

      case 'experience':
        return (
          <div className="flex flex-col" style={{ gap: density.itemGap }}>
            {sections.experience.map((exp) => (
              <div key={exp.id} data-print-avoid-break>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <span className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12.5) }}>
                      {exp.role}
                    </span>
                    {exp.organization && (
                      <span className="text-[#525866]" style={{ fontSize: fs(11.8) }}>
                        {' — '}
                        <span className="italic">{exp.organization}</span>
                      </span>
                    )}
                  </div>
                  <span className="italic text-[#525866] shrink-0" style={{ fontSize: fs(11) }}>
                    {formatRange(exp.startDate, exp.endDate, exp.current)}
                  </span>
                </div>
                {exp.location && (
                  <div className="text-[#525866]" style={{ fontSize: fs(10.8) }}>
                    {exp.location}
                  </div>
                )}
                {exp.highlights.length > 0 && (
                  <ul
                    className="mt-1.5 list-disc pl-5 space-y-1 text-[#1F242D]"
                    style={{ fontSize: fs(11.4), lineHeight: density.lineHeight }}
                  >
                    {exp.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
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
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <span className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12.2) }}>
                      {proj.name}
                    </span>
                    {proj.role && (
                      <span className="italic text-[#525866]" style={{ fontSize: fs(11.3) }}>
                        {' · '}
                        {proj.role}
                      </span>
                    )}
                    {proj.url && (
                      <span className="text-[#525866] ml-2" style={{ fontSize: fs(10.5) }}>
                        ({formatUrlDisplay(proj.url)})
                      </span>
                    )}
                  </div>
                  {proj.period && (
                    <span className="italic text-[#525866] shrink-0" style={{ fontSize: fs(11) }}>
                      {proj.period}
                    </span>
                  )}
                </div>
                {proj.description && (
                  <p
                    className="mt-1 text-[#1F242D]"
                    style={{ fontSize: fs(11.4), lineHeight: density.lineHeight }}
                  >
                    {proj.description}
                  </p>
                )}
                {proj.highlights.length > 0 && (
                  <ul
                    className="mt-1 list-disc pl-5 space-y-0.5 text-[#1F242D]"
                    style={{ fontSize: fs(11.2), lineHeight: density.lineHeight }}
                  >
                    {proj.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        );

      case 'skills':
        return (
          <div className="space-y-1.5">
            {sections.skills.map((grp) => (
              <div key={grp.id} data-print-avoid-break style={{ fontSize: fs(11.4), lineHeight: density.lineHeight }}>
                {grp.category && (
                  <span className="font-semibold text-[#0F1115]">{grp.category}: </span>
                )}
                <span className="text-[#1F242D]">{grp.items.join(', ')}</span>
              </div>
            ))}
          </div>
        );

      case 'education':
        return (
          <div className="flex flex-col" style={{ gap: density.itemGap }}>
            {sections.education.map((edu) => (
              <div key={edu.id} data-print-avoid-break>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <span className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12.2) }}>
                      {edu.degree}
                    </span>
                    {edu.institution && (
                      <span className="italic text-[#525866]" style={{ fontSize: fs(11.5) }}>
                        {' — '}
                        {edu.institution}
                      </span>
                    )}
                  </div>
                  <span className="italic text-[#525866] shrink-0" style={{ fontSize: fs(11) }}>
                    {formatRange(edu.startDate, edu.endDate, false)}
                  </span>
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
          <div className="space-y-1">
            {sections.courses.map((course) => (
              <div
                key={course.id}
                data-print-avoid-break
                className="flex items-baseline justify-between gap-4"
                style={{ fontSize: fs(11.4) }}
              >
                <div>
                  <span className="font-medium text-[#0F1115]">{course.title}</span>
                  {course.issuer && <span className="italic text-[#525866]"> — {course.issuer}</span>}
                </div>
                {course.date && <span className="italic text-[#525866]">{course.date}</span>}
              </div>
            ))}
          </div>
        );

      case 'languages':
        return (
          <div className="flex flex-wrap gap-x-5 gap-y-1" style={{ fontSize: fs(11.4) }}>
            {sections.languages.map((lang) => (
              <span key={lang.id} data-print-avoid-break>
                <span className="font-semibold text-[#0F1115]">{lang.name}</span>
                {lang.proficiency && (
                  <span className="text-[#525866]"> ({lang.proficiency})</span>
                )}
              </span>
            ))}
          </div>
        );

      case 'additional':
        return (
          <div className="space-y-1">
            {sections.additional.text && (
              <p
                className="text-[#1F242D] whitespace-pre-line"
                style={{ fontSize: fs(11.4), lineHeight: density.lineHeight }}
              >
                {sections.additional.text}
              </p>
            )}
            {sections.additional.items.length > 0 && (
              <ul
                className="list-disc pl-5 space-y-1 text-[#1F242D]"
                style={{ fontSize: fs(11.4), lineHeight: density.lineHeight }}
              >
                {sections.additional.items.map((item, i) => (
                  <li key={i}>{item}</li>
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
      {/* Centered Classical Header */}
      <header
        className="text-center pb-4 mb-5 border-b"
        style={{ borderBottomColor: headingColor }}
      >
        {showPhoto && contact.photo && (
          <div className="flex justify-center mb-3">
            <img
              src={contact.photo.dataUrl}
              alt={contact.photo.alt || contact.fullName || 'Profile'}
              className="w-20 h-20 object-cover border border-[#D8DBE0]"
              style={{ borderRadius: getPhotoBorderRadius(customization.photoShape) }}
            />
          </div>
        )}
        <h1
          className="font-serif font-semibold tracking-tight"
          style={{ fontSize: fs(28), lineHeight: 1.15, color: headingColor }}
        >
          {contact.fullName || 'Your Name'}
        </h1>
        {contact.headline && (
          <p
            className="font-serif italic mt-1"
            style={{ color: accent, fontSize: fs(14) }}
          >
            {contact.headline}
          </p>
        )}
        {contactItems.length > 0 && (
          <div
            className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[#525866]"
            style={{ fontSize: fs(10.8) }}
          >
            {contactItems.map((item, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-[#B8BEC9]">·</span>}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {/* Single-Column Body */}
      <div className="flex flex-col" style={{ gap: density.sectionGap }}>
        {bodySections.map((sectionId, idx) => (
          <section key={sectionId}>
            <h2
              className="font-serif font-semibold uppercase tracking-widest pb-1 mb-2.5 border-b border-[#D8DBE0] flex items-baseline gap-2"
              style={{ color: accent, fontSize: fs(11.5), letterSpacing: '0.09em' }}
            >
              {customization.showSectionNumbers && (
                <span className="font-mono text-[#525866]" style={{ fontSize: fs(10) }}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
              )}
              <span>{getHeading(sectionId)}</span>
            </h2>
            {renderSectionBody(sectionId)}
          </section>
        ))}
      </div>
    </div>
  );
};
