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

const SIDEBAR_SECTION_IDS = new Set<SectionId>(['skills', 'languages', 'courses']);

export const AtlasSidebarLayout: React.FC<ThemeRenderProps> = ({
  resume,
  customization,
  getHeading,
  formatRange,
  visibleSections,
}) => {
  const density = getDensityMetrics(customization.density);
  const scale = getFontScaleFactor(customization.fontScale);
  const accent = customization.accentColor;
  const sidebarBg = resolveThemeColor(
    manifest as ThemeManifest,
    customization,
    'sidebarBg',
    '#161920',
  );
  const lightSidebar = isLightColor(sidebarBg);
  const sideText = lightSidebar ? '#0F1115' : '#FFFFFF';
  const sideTextMuted = lightSidebar ? '#525866' : 'rgba(255, 255, 255, 0.72)';
  const sideBorder = lightSidebar ? '#D8DBE0' : 'rgba(255, 255, 255, 0.16)';
  const sideChipBg = lightSidebar ? '#FFFFFF' : 'rgba(255, 255, 255, 0.1)';
  const sideChipText = lightSidebar ? '#0F1115' : 'rgba(255, 255, 255, 0.92)';
  const showPhoto = hasRenderablePhoto(resume, customization);
  const bodySections = getRenderableBodySections(resume, visibleSections);

  const sidebarSections = bodySections.filter((id) => SIDEBAR_SECTION_IDS.has(id));
  const mainSections = bodySections.filter((id) => !SIDEBAR_SECTION_IDS.has(id));
  const { contact, sections } = resume;

  const fs = (px: number) => `${(px * scale).toFixed(2)}px`;
  const padMap = {
    compact: { side: '24px 20px', main: '24px 28px', gap: '14px' },
    standard: { side: '32px 24px', main: '34px 34px', gap: '18px' },
    comfortable: { side: '40px 28px', main: '42px 40px', gap: '22px' },
  }[customization.density];

  const renderSidebarSection = (sectionId: SectionId) => {
    switch (sectionId) {
      case 'skills':
        return (
          <div className="space-y-2.5">
            {sections.skills.map((grp) => (
              <div key={grp.id} data-print-avoid-break>
                {grp.category && (
                  <div
                    className="font-semibold mb-1"
                    style={{ fontSize: fs(11), color: sideText }}
                  >
                    {grp.category}
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {grp.items.map((skill, idx) => (
                    <span
                      key={idx}
                      className="inline-block px-1.5 py-0.5 rounded-xs"
                      style={{
                        fontSize: fs(10.2),
                        backgroundColor: sideChipBg,
                        color: sideChipText,
                        border: lightSidebar ? `1px solid ${sideBorder}` : undefined,
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      case 'languages':
        return (
          <div className="space-y-1.5">
            {sections.languages.map((lang) => (
              <div
                key={lang.id}
                data-print-avoid-break
                className="flex items-baseline justify-between gap-2"
              >
                <span className="font-medium" style={{ fontSize: fs(11.2), color: sideText }}>
                  {lang.name}
                </span>
                {lang.proficiency && (
                  <span
                    className="font-mono text-right"
                    style={{ fontSize: fs(10), color: sideTextMuted }}
                  >
                    {lang.proficiency}
                  </span>
                )}
              </div>
            ))}
          </div>
        );

      case 'courses':
        return (
          <div className="space-y-2">
            {sections.courses.map((course) => (
              <div key={course.id} data-print-avoid-break>
                <div className="font-medium" style={{ fontSize: fs(11), color: sideText }}>
                  {course.title}
                </div>
                <div style={{ fontSize: fs(10), color: sideTextMuted }}>
                  {[course.issuer, course.date].filter(Boolean).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  const renderMainSection = (sectionId: SectionId) => {
    if (isCustomSectionId(sectionId)) {
      const custom = resume.customSections.find((item) => item.id === sectionId);
      if (!custom) return null;
      return (
        <div className="flex flex-col" style={{ gap: density.itemGap }}>
          {custom.items.map((item) => (
            <div key={item.id} data-print-avoid-break>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12.2) }}>
                  {item.title}
                </h3>
                {item.period && (
                  <span className="font-mono text-[#525866] shrink-0" style={{ fontSize: fs(10.2) }}>
                    {item.period}
                  </span>
                )}
              </div>
              {item.subtitle && (
                <div className="text-[#525866]" style={{ fontSize: fs(11.2) }}>
                  {item.subtitle}
                </div>
              )}
              {item.description && (
                <p
                  className="mt-1 text-[#1F242D] whitespace-pre-line"
                  style={{ fontSize: fs(11.3), lineHeight: density.lineHeight }}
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
              <div
                key={exp.id}
                data-print-avoid-break
                className="pl-3 border-l-2 border-[#E5E7EB]"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12.5) }}>
                    {exp.role}
                  </h3>
                  <span className="font-mono text-[#525866] shrink-0" style={{ fontSize: fs(10.2) }}>
                    {formatRange(exp.startDate, exp.endDate, exp.current)}
                  </span>
                </div>
                <div className="font-medium" style={{ color: accent, fontSize: fs(11.3) }}>
                  {[exp.organization, exp.location].filter(Boolean).join(' · ')}
                </div>
                {exp.highlights.length > 0 && (
                  <ul
                    className="mt-1.5 space-y-1 text-[#1F242D]"
                    style={{ fontSize: fs(11.3), lineHeight: density.lineHeight }}
                  >
                    {exp.highlights.map((h, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-[#525866]">•</span>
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
                  <h3 className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12.2) }}>
                    {proj.name}
                    {proj.role ? (
                      <span className="font-normal text-[#525866]"> · {proj.role}</span>
                    ) : null}
                  </h3>
                  {proj.period && (
                    <span className="font-mono text-[#525866] shrink-0" style={{ fontSize: fs(10.2) }}>
                      {proj.period}
                    </span>
                  )}
                </div>
                {proj.url && (
                  <div className="font-mono text-[#525866]" style={{ fontSize: fs(10.2) }}>
                    {formatUrlDisplay(proj.url)}
                  </div>
                )}
                {proj.description && (
                  <p
                    className="mt-1 text-[#1F242D]"
                    style={{ fontSize: fs(11.3), lineHeight: density.lineHeight }}
                  >
                    {proj.description}
                  </p>
                )}
                {proj.highlights.length > 0 && (
                  <ul
                    className="mt-1 space-y-0.5 text-[#1F242D]"
                    style={{ fontSize: fs(11.1), lineHeight: density.lineHeight }}
                  >
                    {proj.highlights.map((h, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-[#525866]">•</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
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
                  <h3 className="font-semibold text-[#0F1115]" style={{ fontSize: fs(12.2) }}>
                    {edu.degree}
                  </h3>
                  <span className="font-mono text-[#525866] shrink-0" style={{ fontSize: fs(10.2) }}>
                    {formatRange(edu.startDate, edu.endDate, false)}
                  </span>
                </div>
                <div className="text-[#525866]" style={{ fontSize: fs(11.3) }}>
                  {[edu.institution, edu.location].filter(Boolean).join(' · ')}
                </div>
                {edu.notes && (
                  <p
                    className="mt-1 text-[#1F242D]"
                    style={{ fontSize: fs(11.1), lineHeight: density.lineHeight }}
                  >
                    {edu.notes}
                  </p>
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
                style={{ fontSize: fs(11.3), lineHeight: density.lineHeight }}
              >
                {sections.additional.text}
              </p>
            )}
            {sections.additional.items.length > 0 && (
              <ul
                className="space-y-1 text-[#1F242D]"
                style={{ fontSize: fs(11.3), lineHeight: density.lineHeight }}
              >
                {sections.additional.items.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-[#525866]">•</span>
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
    <div className="bg-white text-[#0F1115] font-sans w-full min-h-full grid grid-cols-[31%_69%]">
      {/* Sidebar */}
      <aside
        className="flex flex-col"
        style={{
          padding: padMap.side,
          gap: padMap.gap,
          backgroundColor: sidebarBg,
          color: sideText,
          borderRight: lightSidebar ? `1px solid ${sideBorder}` : undefined,
        }}
      >
        {showPhoto && contact.photo && (
          <div className="flex justify-start">
            <img
              src={contact.photo.dataUrl}
              alt={contact.photo.alt || contact.fullName || 'Profile'}
              className="w-24 h-24 object-cover border-2"
              style={{
                borderRadius: getPhotoBorderRadius(customization.photoShape),
                borderColor: sideBorder,
              }}
            />
          </div>
        )}

        {/* Contact Details */}
        <div className="space-y-2">
          <h2
            className="font-mono uppercase tracking-wider pb-1 border-b"
            style={{ color: accent, fontSize: fs(10), borderColor: sideBorder }}
          >
            {getHeading('contact')}
          </h2>
          <div className="space-y-1.5 break-words" style={{ fontSize: fs(10.8), color: sideText }}>
            {contact.email && <div>{contact.email}</div>}
            {contact.phone && <div>{contact.phone}</div>}
            {contact.location && <div style={{ color: sideTextMuted }}>{contact.location}</div>}
            {contact.links.map((lnk) => (
              <div
                key={lnk.id}
                className="font-mono"
                style={{ fontSize: fs(10), color: sideTextMuted }}
              >
                {lnk.label ? `${lnk.label}: ` : ''}
                {formatUrlDisplay(lnk.url)}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Sections */}
        {sidebarSections.map((sectionId, idx) => (
          <section key={sectionId} className="space-y-2">
            <h2
              className="font-mono uppercase tracking-wider pb-1 border-b flex items-center gap-1.5"
              style={{ color: accent, fontSize: fs(10), borderColor: sideBorder }}
            >
              {customization.showSectionNumbers && (
                <span style={{ color: sideTextMuted }}>S{idx + 1}</span>
              )}
              <span>{getHeading(sectionId)}</span>
            </h2>
            {renderSidebarSection(sectionId)}
          </section>
        ))}
      </aside>

      {/* Main Content Column */}
      <main className="flex flex-col" style={{ padding: padMap.main, gap: padMap.gap }}>
        <header className="pb-4 border-b-2 border-[#0F1115]">
          <h1
            className="font-bold tracking-tight text-[#0F1115]"
            style={{ fontSize: fs(25), lineHeight: 1.12 }}
          >
            {contact.fullName || 'Your Name'}
          </h1>
          {contact.headline && (
            <p
              className="mt-1.5 font-medium"
              style={{ color: accent, fontSize: fs(13) }}
            >
              {contact.headline}
            </p>
          )}
        </header>

        <div className="flex flex-col" style={{ gap: padMap.gap }}>
          {mainSections.map((sectionId, idx) => (
            <section key={sectionId}>
              <h2
                className="font-semibold uppercase tracking-wider text-[#0F1115] pb-1.5 mb-2.5 border-b border-[#D8DBE0] flex items-center gap-2"
                style={{ fontSize: fs(11), letterSpacing: '0.07em' }}
              >
                {customization.showSectionNumbers && (
                  <span className="font-mono" style={{ color: accent }}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                )}
                <span>{getHeading(sectionId)}</span>
              </h2>
              {renderMainSection(sectionId)}
            </section>
          ))}
        </div>
      </main>
    </div>
  );
};
