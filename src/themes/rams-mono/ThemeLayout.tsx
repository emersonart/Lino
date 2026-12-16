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
  isLightColor,
  resolveThemeColor,
} from '../shared';
import type { ThemeManifest, ThemeRenderProps } from '../types';

export const RamsMonoLayout: React.FC<ThemeRenderProps> = ({
  resume,
  customization,
  getHeading,
  formatRange,
  visibleSections,
}) => {
  const density = getDensityMetrics(customization.density);
  const scale = getFontScaleFactor(customization.fontScale);
  const accent = customization.accentColor;
  const headerBg = resolveThemeColor(
    manifest as ThemeManifest,
    customization,
    'headerBg',
    '#F7F8FA',
  );
  const lightHeaderStrip = isLightColor(headerBg);
  const showPhoto = hasRenderablePhoto(resume, customization);
  const bodySections = getRenderableBodySections(resume, visibleSections);
  const { contact, sections } = resume;

  const fs = (px: number) => `${(px * scale).toFixed(2)}px`;

  const renderSectionBody = (sectionId: SectionId) => {
    if (isCustomSectionId(sectionId)) {
      const custom = resume.customSections.find((item) => item.id === sectionId);
      if (!custom) return null;
      return (
        <div className="divide-y divide-[#E5E7EB]">
          {custom.items.map((item) => (
            <div key={item.id} data-print-avoid-break className="py-2 first:pt-0 last:pb-0">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12) }}>
                  {item.title}
                </h3>
                {item.period && (
                  <span className="font-mono text-[#525866] shrink-0" style={{ fontSize: fs(10) }}>
                    [{item.period}]
                  </span>
                )}
              </div>
              {item.subtitle && (
                <div className="font-mono text-[#525866]" style={{ fontSize: fs(10.5) }}>
                  {item.subtitle}
                </div>
              )}
              {item.description && (
                <p
                  className="mt-1 text-[#1F242D] whitespace-pre-line"
                  style={{ fontSize: fs(11.2), lineHeight: density.lineHeight }}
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
            style={{ fontSize: fs(11.5), lineHeight: density.lineHeight }}
          >
            {sections.summary.text}
          </p>
        );

      case 'experience':
        return (
          <div className="divide-y divide-[#E5E7EB]">
            {sections.experience.map((exp) => (
              <div key={exp.id} data-print-avoid-break className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <h3 className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12.2) }}>
                      {exp.role}
                    </h3>
                    {exp.organization && (
                      <span className="font-mono text-[#525866]" style={{ fontSize: fs(10.8) }}>
                        @ {exp.organization}
                      </span>
                    )}
                  </div>
                  <span
                    className="font-mono text-[#0F1115] shrink-0"
                    style={{ fontSize: fs(10) }}
                  >
                    [{formatRange(exp.startDate, exp.endDate, exp.current)}]
                  </span>
                </div>
                {exp.location && (
                  <div className="font-mono text-[#525866]" style={{ fontSize: fs(10) }}>
                    {exp.location}
                  </div>
                )}
                {exp.highlights.length > 0 && (
                  <ul
                    className="mt-1.5 space-y-1 text-[#1F242D]"
                    style={{ fontSize: fs(11.2), lineHeight: density.lineHeight }}
                  >
                    {exp.highlights.map((h, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-mono select-none" style={{ color: accent }}>
                          +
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
          <div className="divide-y divide-[#E5E7EB]">
            {sections.projects.map((proj) => (
              <div key={proj.id} data-print-avoid-break className="py-2 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <h3 className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12) }}>
                      {proj.name}
                    </h3>
                    {proj.url && (
                      <span className="font-mono text-[#525866]" style={{ fontSize: fs(10) }}>
                        {formatUrlDisplay(proj.url)}
                      </span>
                    )}
                  </div>
                  {proj.period && (
                    <span className="font-mono text-[#525866] shrink-0" style={{ fontSize: fs(10) }}>
                      [{proj.period}]
                    </span>
                  )}
                </div>
                {proj.description && (
                  <p
                    className="mt-1 text-[#1F242D]"
                    style={{ fontSize: fs(11.2), lineHeight: density.lineHeight }}
                  >
                    {proj.description}
                  </p>
                )}
                {proj.highlights.length > 0 && (
                  <ul
                    className="mt-1 space-y-0.5 text-[#1F242D]"
                    style={{ fontSize: fs(11), lineHeight: density.lineHeight }}
                  >
                    {proj.highlights.map((h, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-mono" style={{ color: accent }}>
                          +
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {sections.skills.map((grp) => (
              <div
                key={grp.id}
                data-print-avoid-break
                className="border border-[#D8DBE0] bg-[#F7F8FA] p-2"
              >
                {grp.category && (
                  <div
                    className="font-mono uppercase tracking-wider text-[#0F1115] mb-1"
                    style={{ fontSize: fs(9.8) }}
                  >
                    {grp.category}
                  </div>
                )}
                <div className="text-[#1F242D]" style={{ fontSize: fs(11) }}>
                  {grp.items.join(' / ')}
                </div>
              </div>
            ))}
          </div>
        );

      case 'education':
        return (
          <div className="space-y-2">
            {sections.education.map((edu) => (
              <div
                key={edu.id}
                data-print-avoid-break
                className="flex items-baseline justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-[#0F1115]" style={{ fontSize: fs(11.8) }}>
                    {edu.degree}
                  </div>
                  <div className="font-mono text-[#525866]" style={{ fontSize: fs(10.5) }}>
                    {[edu.institution, edu.location].filter(Boolean).join(' · ')}
                  </div>
                  {edu.notes && (
                    <div className="text-[#1F242D] mt-0.5" style={{ fontSize: fs(11) }}>
                      {edu.notes}
                    </div>
                  )}
                </div>
                <span className="font-mono text-[#0F1115] shrink-0" style={{ fontSize: fs(10) }}>
                  [{formatRange(edu.startDate, edu.endDate, false)}]
                </span>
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
                className="flex items-baseline justify-between gap-3"
                style={{ fontSize: fs(11) }}
              >
                <span>
                  <span className="font-medium text-[#0F1115]">{course.title}</span>
                  {course.issuer && (
                    <span className="font-mono text-[#525866]"> · {course.issuer}</span>
                  )}
                </span>
                {course.date && (
                  <span className="font-mono text-[#525866] shrink-0" style={{ fontSize: fs(10) }}>
                    [{course.date}]
                  </span>
                )}
              </div>
            ))}
          </div>
        );

      case 'languages':
        return (
          <div className="flex flex-wrap gap-2">
            {sections.languages.map((lang) => (
              <div
                key={lang.id}
                data-print-avoid-break
                className="border border-[#D8DBE0] px-2 py-1 flex items-center gap-2"
              >
                <span className="font-semibold text-[#0F1115]" style={{ fontSize: fs(11) }}>
                  {lang.name}
                </span>
                {lang.proficiency && (
                  <span className="font-mono text-[#525866]" style={{ fontSize: fs(10) }}>
                    {lang.proficiency}
                  </span>
                )}
              </div>
            ))}
          </div>
        );

      case 'additional':
        return (
          <div className="space-y-1">
            {sections.additional.text && (
              <p
                className="text-[#1F242D] whitespace-pre-line"
                style={{ fontSize: fs(11.2), lineHeight: density.lineHeight }}
              >
                {sections.additional.text}
              </p>
            )}
            {sections.additional.items.length > 0 && (
              <ul
                className="space-y-1 text-[#1F242D]"
                style={{ fontSize: fs(11.2), lineHeight: density.lineHeight }}
              >
                {sections.additional.items.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono" style={{ color: accent }}>
                      +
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
      {/* Technical Spec Header Box */}
      <header className="border border-[#0F1115] mb-5">
        <div className="p-3.5 flex items-center justify-between gap-4 border-b border-[#0F1115]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                className="inline-block w-2 h-2"
                style={{ backgroundColor: accent }}
              />
              <span
                className="font-mono uppercase tracking-widest text-[#525866]"
                style={{ fontSize: fs(9.5) }}
              >
                CURRICULUM VITAE
              </span>
            </div>
            <h1
              className="font-bold tracking-tight text-[#0F1115]"
              style={{ fontSize: fs(24), lineHeight: 1.12 }}
            >
              {contact.fullName || 'Your Name'}
            </h1>
            {contact.headline && (
              <p className="font-mono text-[#525866] mt-1" style={{ fontSize: fs(11.5) }}>
                {contact.headline}
              </p>
            )}
          </div>

          {showPhoto && contact.photo && (
            <img
              src={contact.photo.dataUrl}
              alt={contact.photo.alt || contact.fullName || 'Profile'}
              className="w-18 h-18 object-cover border border-[#0F1115] shrink-0"
              style={{ borderRadius: getPhotoBorderRadius(customization.photoShape) }}
            />
          )}
        </div>

        {/* Contact Metadata Strip */}
        <div
          className="px-3.5 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono"
          style={{
            fontSize: fs(10),
            backgroundColor: headerBg,
            color: lightHeaderStrip ? '#0F1115' : '#FFFFFF',
          }}
        >
          {contact.email && <span>{contact.email}</span>}
          {contact.phone && <span>{contact.phone}</span>}
          {contact.location && <span>{contact.location}</span>}
          {contact.links.map((lnk) => (
            <span
              key={lnk.id}
              style={{ color: lightHeaderStrip ? '#525866' : 'rgba(255, 255, 255, 0.78)' }}
            >
              {lnk.label ? `${lnk.label}: ` : ''}
              {formatUrlDisplay(lnk.url)}
            </span>
          ))}
        </div>
      </header>

      {/* Sections */}
      <div className="flex flex-col" style={{ gap: density.sectionGap }}>
        {bodySections.map((sectionId, idx) => (
          <section key={sectionId}>
            <div className="flex items-center gap-2 pb-1 mb-2 border-b border-[#0F1115]">
              {customization.showSectionNumbers && (
                <span
                  className="font-mono font-semibold px-1.5 py-0.5 text-white"
                  style={{ backgroundColor: accent, fontSize: fs(9.5) }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
              )}
              <h2
                className="font-mono font-semibold uppercase tracking-wider text-[#0F1115]"
                style={{ fontSize: fs(10.5), letterSpacing: '0.08em' }}
              >
                {getHeading(sectionId)}
              </h2>
            </div>
            {renderSectionBody(sectionId)}
          </section>
        ))}
      </div>
    </div>
  );
};
