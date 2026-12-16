import type {
  ContactInfo,
  CourseItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ProjectItem,
  ResumeLink,
  SectionId,
  SkillGroup,
} from '../types/resume';
import type { ParsedBlockToApply } from '../store/useResumeStore';
import { createId } from '../utils/id';
import type { ExtractionSource } from './extractors';

export interface DetectedResumeBlock {
  id: string;
  sectionId: SectionId;
  sourceTag: 'PDF' | 'OCR' | 'TXT';
  confidence: number;
  preview: string;
  itemCount?: number;
  payload: ParsedBlockToApply;
}

export interface ParsedResumeResult {
  rawText: string;
  blocks: DetectedResumeBlock[];
}

type BodySectionKey =
  | 'summary'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'courses'
  | 'languages'
  | 'additional';

const HEADING_PATTERNS: Array<{ key: BodySectionKey; patterns: RegExp[] }> = [
  {
    key: 'summary',
    patterns: [
      /^(summary|professional\s+summary|profile|about(\s+me)?|objective)$/i,
      /^(resumo(\s+profissional)?|perfil(\s+profissional)?|sobre(\s+mim)?|objetivo)$/i,
      /^(resumen(\s+profesional)?|perfil(\s+profesional)?|sobre\s+m[íi]|objetivo)$/i,
    ],
  },
  {
    key: 'experience',
    patterns: [
      /^(experience|work\s+experience|professional\s+experience|employment(\s+history)?|career)$/i,
      /^(experi[êe]ncia(\s+profissional)?|hist[óo]rico\s+profissional|atua[çc][ãa]o)$/i,
      /^(experiencia(\s+laboral|\s+profesional)?|trayectoria)$/i,
    ],
  },
  {
    key: 'projects',
    patterns: [
      /^(projects|featured\s+projects|selected\s+projects|open\s+source)$/i,
      /^(projetos(\s+em\s+destaque)?)$/i,
      /^(proyectos(\s+destacados)?)$/i,
    ],
  },
  {
    key: 'skills',
    patterns: [
      /^(skills|technical\s+skills|core\s+competencies|technologies|tech\s+stack|tools)$/i,
      /^(habilidades|compet[êe]ncias(\s+t[ée]cnicas)?|tecnologias|conhecimentos)$/i,
      /^(habilidades|competencias(\s+t[ée]cnicas)?|tecnolog[íi]as)$/i,
    ],
  },
  {
    key: 'education',
    patterns: [
      /^(education|academic\s+background|academic\s+credentials|studies)$/i,
      /^(forma[çc][ãa]o(\s+acad[êe]mica)?|educa[çc][ãa]o|escolaridade)$/i,
      /^(educaci[óo]n|formaci[óo]n(\s+acad[ée]mica)?|estudios)$/i,
    ],
  },
  {
    key: 'courses',
    patterns: [
      /^(courses|certifications|courses\s*&\s*certifications|licenses|training)$/i,
      /^(cursos(\s+e\s+certifica[çc][õo]es)?|certifica[çc][õo]es)$/i,
      /^(cursos(\s+y\s+certificaciones)?|certificaciones)$/i,
    ],
  },
  {
    key: 'languages',
    patterns: [
      /^(languages|spoken\s+languages)$/i,
      /^(idiomas|l[íi]nguas)$/i,
    ],
  },
  {
    key: 'additional',
    patterns: [
      /^(additional(\s+info|\s+information)?|awards|honors|publications|volunteering|interests)$/i,
      /^(informa[çc][õo]es\s+adicionais|pr[êe]mios|publica[çc][õo]es|voluntariado)$/i,
      /^(informaci[óo]n\s+adicional|premios|publicaciones|voluntariado)$/i,
    ],
  },
];

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const EMAIL_RE_G = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{4,5}[\s.-]?\d{4}/;
const URL_RE = /(?:https?:\/\/)?(?:www\.)?(?:github\.com|linkedin\.com|gitlab\.com|dribbble\.com|behance\.net|[a-zA-Z0-9-]+\.[a-zA-Z]{2,})(?:\/[^\s,;|)]*)?/gi;
const DATE_RANGE_RE =
  /((?:19|20)\d{2}(?:[-/.]\d{1,2})?|\d{1,2}\/(?:19|20)\d{2})\s*(?:[-–—]|to|a|até|hasta)\s*((?:19|20)\d{2}(?:[-/.]\d{1,2})?|\d{1,2}\/(?:19|20)\d{2}|present|current|atual|presente|actual|atualmente)/i;

function normalizeHeadingLine(line: string): string {
  return line
    .replace(/^[\d.\s/:-]+/, '')
    .replace(/[:\-–—]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchSectionHeading(line: string): BodySectionKey | null {
  const cleaned = normalizeHeadingLine(line);
  if (!cleaned || cleaned.length > 48) return null;

  for (const entry of HEADING_PATTERNS) {
    if (entry.patterns.some((re) => re.test(cleaned))) {
      return entry.key;
    }
  }
  return null;
}

function stripBullet(line: string): string {
  return line.replace(/^\s*(?:[-•*+–—]|\d+[.)])\s+/, '').trim();
}

function isBulletLine(line: string): boolean {
  return /^\s*(?:[-•*+–—]|\d+[.)])\s+/.test(line);
}

function inferLinkLabel(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes('github.com')) return 'GitHub';
  if (lower.includes('linkedin.com')) return 'LinkedIn';
  if (lower.includes('gitlab.com')) return 'GitLab';
  if (lower.includes('behance.net')) return 'Behance';
  if (lower.includes('dribbble.com')) return 'Dribbble';
  return 'Website';
}

function parseContactFromHeader(headerLines: string[]): Partial<ContactInfo> | null {
  const joined = headerLines.join('\n');
  const email = joined.match(EMAIL_RE)?.[0] ?? '';
  const phoneMatch = joined.match(PHONE_RE)?.[0]?.trim() ?? '';

  const links: ResumeLink[] = [];
  const seenUrls = new Set<string>();
  const joinedWithoutEmails = joined.replace(EMAIL_RE_G, ' ');
  const urlMatches = joinedWithoutEmails.match(URL_RE) ?? [];
  for (const rawUrl of urlMatches) {
    if (rawUrl.includes('@')) continue;
    const clean = rawUrl.replace(/[.,;)]+$/, '');
    if (clean.length < 5 || seenUrls.has(clean.toLowerCase())) continue;
    seenUrls.add(clean.toLowerCase());
    links.push({
      id: createId('lnk'),
      label: inferLinkLabel(clean),
      url: clean,
    });
  }

  let fullName = '';
  let headline = '';
  let location = '';

  const candidateLines = headerLines
    .map((l) => l.trim())
    .filter((l) => l.length > 1)
    .filter((l) => !EMAIL_RE.test(l) || l.split(/\s+/).length <= 5);

  for (const line of candidateLines) {
    const withoutContacts = line
      .replace(EMAIL_RE, '')
      .replace(PHONE_RE, '')
      .replace(URL_RE, '')
      .replace(/[|·•]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!withoutContacts) continue;

    if (!fullName && withoutContacts.length <= 50 && !/\d{3,}/.test(withoutContacts)) {
      fullName = withoutContacts;
      continue;
    }

    if (
      !headline &&
      withoutContacts.length <= 80 &&
      !/,\s*[A-Z]{2,}$/.test(withoutContacts)
    ) {
      headline = withoutContacts;
      continue;
    }

    if (!location && withoutContacts.length <= 60) {
      location = withoutContacts;
    }
  }

  if (!fullName && !email && !phoneMatch && links.length === 0) {
    return null;
  }

  return {
    fullName,
    headline,
    email,
    phone: phoneMatch,
    location,
    links,
  };
}

function parseExperienceLines(lines: string[]): ExperienceItem[] {
  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;

  const pushCurrent = () => {
    if (current && (current.role || current.organization)) {
      items.push(current);
    }
    current = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const dateMatch = line.match(DATE_RANGE_RE);

    if (isBulletLine(line)) {
      const bulletText = stripBullet(line);
      if (current) {
        current.highlights.push(bulletText);
      } else {
        current = {
          id: createId('exp'),
          role: bulletText,
          organization: '',
          location: '',
          startDate: '',
          endDate: '',
          current: false,
          highlights: [],
        };
      }
      continue;
    }

    if (dateMatch) {
      const startDate = dateMatch[1].trim();
      const rawEnd = dateMatch[2].trim();
      const isCurrent = /present|current|atual|presente|actual/i.test(rawEnd);
      const endDate = isCurrent ? '' : rawEnd;

      const textWithoutDate = line
        .replace(dateMatch[0], '')
        .replace(/[()[\]|]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (current && !current.startDate && !textWithoutDate) {
        current.startDate = startDate;
        current.endDate = endDate;
        current.current = isCurrent;
      } else {
        pushCurrent();
        const parts = textWithoutDate
          .split(/\s+(?:@|—|–|-|·)\s+/)
          .map((p) => p.trim())
          .filter(Boolean);

        current = {
          id: createId('exp'),
          role: parts[0] || textWithoutDate || 'Role',
          organization: parts[1] || '',
          location: parts[2] || '',
          startDate,
          endDate,
          current: isCurrent,
          highlights: [],
        };
      }
      continue;
    }

    // Line without bullet or date: either a header line or org line or continuation
    if (!current) {
      const parts = line
        .split(/\s+(?:@|—|–|\|)\s+/)
        .map((p) => p.trim())
        .filter(Boolean);
      current = {
        id: createId('exp'),
        role: parts[0] || line,
        organization: parts[1] || '',
        location: parts[2] || '',
        startDate: '',
        endDate: '',
        current: false,
        highlights: [],
      };
    } else if (!current.organization && line.length < 70) {
      current.organization = line;
    } else {
      current.highlights.push(line);
    }
  }

  pushCurrent();
  return items;
}

function parseEducationLines(lines: string[]): EducationItem[] {
  const items: EducationItem[] = [];
  let current: EducationItem | null = null;

  const pushCurrent = () => {
    if (current && (current.degree || current.institution)) {
      items.push(current);
    }
    current = null;
  };

  for (const rawLine of lines) {
    const line = stripBullet(rawLine.trim());
    if (!line) continue;

    const dateMatch = line.match(DATE_RANGE_RE);
    const singleYear = !dateMatch ? line.match(/\b((?:19|20)\d{2})\b/) : null;

    if (dateMatch || singleYear) {
      const startDate = dateMatch ? dateMatch[1].trim() : '';
      const endDate = dateMatch
        ? /present|current|atual|presente|actual/i.test(dateMatch[2])
          ? ''
          : dateMatch[2].trim()
        : singleYear?.[1] ?? '';

      const rest = line
        .replace(dateMatch ? dateMatch[0] : singleYear?.[0] ?? '', '')
        .replace(/[()[\]|]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (current && !current.endDate && !current.startDate && !rest) {
        current.startDate = startDate;
        current.endDate = endDate;
      } else {
        pushCurrent();
        const parts = rest
          .split(/\s+(?:—|–|-|·)\s+/)
          .map((p) => p.trim())
          .filter(Boolean);
        current = {
          id: createId('edu'),
          degree: parts[0] || rest || 'Degree',
          institution: parts[1] || '',
          location: parts[2] || '',
          startDate,
          endDate,
          notes: '',
        };
      }
      continue;
    }

    if (!current) {
      const parts = line
        .split(/\s+(?:—|–|-|·)\s+/)
        .map((p) => p.trim())
        .filter(Boolean);
      current = {
        id: createId('edu'),
        degree: parts[0] || line,
        institution: parts[1] || '',
        location: '',
        startDate: '',
        endDate: '',
        notes: '',
      };
    } else if (!current.institution) {
      current.institution = line;
    } else {
      current.notes = current.notes ? `${current.notes} ${line}` : line;
    }
  }

  pushCurrent();
  return items;
}

function parseSkillsLines(lines: string[]): SkillGroup[] {
  const groups: SkillGroup[] = [];
  const uncategorized: string[] = [];

  for (const rawLine of lines) {
    const line = stripBullet(rawLine.trim());
    if (!line) continue;

    const colonIdx = line.indexOf(':');
    if (colonIdx > 0 && colonIdx < 36) {
      const category = line.slice(0, colonIdx).trim();
      const rest = line.slice(colonIdx + 1).trim();
      const items = rest
        .split(/[,|•·/]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (items.length > 0) {
        groups.push({ id: createId('skl'), category, items });
      }
    } else {
      const parts = line
        .split(/[,|•·]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      uncategorized.push(...parts);
    }
  }

  if (uncategorized.length > 0) {
    groups.push({
      id: createId('skl'),
      category: groups.length > 0 ? 'Other' : 'Skills',
      items: uncategorized,
    });
  }

  return groups;
}

function parseProjectsLines(lines: string[]): ProjectItem[] {
  const items: ProjectItem[] = [];
  let current: ProjectItem | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (isBulletLine(line)) {
      const text = stripBullet(line);
      if (current) {
        current.highlights.push(text);
      } else {
        current = {
          id: createId('prj'),
          name: text,
          role: '',
          url: '',
          period: '',
          description: '',
          highlights: [],
        };
      }
      continue;
    }

    if (!current) {
      const url = line.match(URL_RE)?.[0] ?? '';
      const cleanName = line.replace(URL_RE, '').replace(/[()|—–-]+\s*$/, '').trim();
      current = {
        id: createId('prj'),
        name: cleanName || url || line,
        role: '',
        url,
        period: '',
        description: '',
        highlights: [],
      };
    } else if (!current.description) {
      current.description = line;
    } else {
      items.push(current);
      const url = line.match(URL_RE)?.[0] ?? '';
      current = {
        id: createId('prj'),
        name: line.replace(URL_RE, '').trim() || line,
        role: '',
        url,
        period: '',
        description: '',
        highlights: [],
      };
    }
  }

  if (current) items.push(current);
  return items;
}

function parseCoursesLines(lines: string[]): CourseItem[] {
  return lines
    .map((l) => stripBullet(l.trim()))
    .filter(Boolean)
    .map((line) => {
      const year = line.match(/\b((?:19|20)\d{2})\b/)?.[1] ?? '';
      const clean = year ? line.replace(year, '').replace(/[(),-]+\s*$/, '').trim() : line;
      const parts = clean.split(/\s+(?:—|–|-|·)\s+/).map((p) => p.trim()).filter(Boolean);
      return {
        id: createId('crs'),
        title: parts[0] || clean,
        issuer: parts[1] || '',
        date: year,
        url: '',
      };
    });
}

function parseLanguagesLines(lines: string[]): LanguageItem[] {
  const results: LanguageItem[] = [];
  for (const rawLine of lines) {
    const cleaned = stripBullet(rawLine.trim());
    if (!cleaned) continue;

    const segments = cleaned.split(/,(?![^()]*\))|[|·;]/);

    for (const seg of segments) {
      const part = seg.trim();
      if (!part) continue;
      const match = part.match(/^(.+?)\s*(?:[:\-–—]|[(])\s*(.+?)[)]?$/);
      if (match) {
        results.push({
          id: createId('lng'),
          name: match[1].trim(),
          proficiency: match[2].trim(),
        });
      } else {
        results.push({
          id: createId('lng'),
          name: part,
          proficiency: '',
        });
      }
    }
  }
  return results;
}

export function parseResumeText(
  rawText: string,
  source: ExtractionSource = 'txt',
  baseConfidence = 95,
): ParsedResumeResult {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd());

  const sourceTag: 'PDF' | 'OCR' | 'TXT' =
    source === 'pdf' ? 'PDF' : source === 'ocr' ? 'OCR' : 'TXT';

  const headerLines: string[] = [];
  const buckets = new Map<BodySectionKey, string[]>();
  let activeKey: BodySectionKey | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (activeKey) {
        const list = buckets.get(activeKey) ?? [];
        list.push('');
        buckets.set(activeKey, list);
      }
      continue;
    }

    const matchedHeading = matchSectionHeading(trimmed);
    if (matchedHeading) {
      activeKey = matchedHeading;
      if (!buckets.has(matchedHeading)) {
        buckets.set(matchedHeading, []);
      }
      continue;
    }

    if (!activeKey) {
      headerLines.push(trimmed);
    } else {
      const list = buckets.get(activeKey) ?? [];
      list.push(trimmed);
      buckets.set(activeKey, list);
    }
  }

  const blocks: DetectedResumeBlock[] = [];

  const contact = parseContactFromHeader(headerLines);
  if (contact) {
    const previewParts = [
      contact.fullName,
      contact.email,
      contact.phone,
      contact.links?.[0]?.url,
    ].filter(Boolean);
    blocks.push({
      id: createId('blk'),
      sectionId: 'contact',
      sourceTag,
      confidence: Math.min(99, baseConfidence),
      preview: previewParts.join(' · '),
      payload: { sectionId: 'contact', contact },
    });
  }

  for (const [key, sectionLines] of buckets.entries()) {
    const nonEmpty = sectionLines.filter((l) => l.trim().length > 0);
    if (nonEmpty.length === 0) continue;

    if (key === 'summary') {
      const summary = nonEmpty.join(' ').replace(/\s+/g, ' ').trim();
      blocks.push({
        id: createId('blk'),
        sectionId: 'summary',
        sourceTag,
        confidence: Math.max(75, baseConfidence - 2),
        preview: summary.slice(0, 140),
        payload: { sectionId: 'summary', summary },
      });
    } else if (key === 'experience') {
      const experience = parseExperienceLines(sectionLines);
      if (experience.length > 0) {
        blocks.push({
          id: createId('blk'),
          sectionId: 'experience',
          sourceTag,
          confidence: Math.max(70, baseConfidence - 4),
          itemCount: experience.length,
          preview: experience
            .slice(0, 2)
            .map((e) => [e.role, e.organization].filter(Boolean).join(' @ '))
            .join('; '),
          payload: { sectionId: 'experience', experience },
        });
      }
    } else if (key === 'projects') {
      const projects = parseProjectsLines(sectionLines);
      if (projects.length > 0) {
        blocks.push({
          id: createId('blk'),
          sectionId: 'projects',
          sourceTag,
          confidence: Math.max(70, baseConfidence - 5),
          itemCount: projects.length,
          preview: projects.map((p) => p.name).slice(0, 3).join(' · '),
          payload: { sectionId: 'projects', projects },
        });
      }
    } else if (key === 'skills') {
      const skills = parseSkillsLines(nonEmpty);
      if (skills.length > 0) {
        blocks.push({
          id: createId('blk'),
          sectionId: 'skills',
          sourceTag,
          confidence: Math.max(75, baseConfidence - 2),
          itemCount: skills.reduce((sum, g) => sum + g.items.length, 0),
          preview: skills
            .flatMap((g) => g.items)
            .slice(0, 6)
            .join(', '),
          payload: { sectionId: 'skills', skills },
        });
      }
    } else if (key === 'education') {
      const education = parseEducationLines(sectionLines);
      if (education.length > 0) {
        blocks.push({
          id: createId('blk'),
          sectionId: 'education',
          sourceTag,
          confidence: Math.max(75, baseConfidence - 3),
          itemCount: education.length,
          preview: education
            .map((e) => [e.degree, e.institution].filter(Boolean).join(' — '))
            .slice(0, 2)
            .join('; '),
          payload: { sectionId: 'education', education },
        });
      }
    } else if (key === 'courses') {
      const courses = parseCoursesLines(nonEmpty);
      if (courses.length > 0) {
        blocks.push({
          id: createId('blk'),
          sectionId: 'courses',
          sourceTag,
          confidence: Math.max(70, baseConfidence - 5),
          itemCount: courses.length,
          preview: courses.map((c) => c.title).slice(0, 3).join(' · '),
          payload: { sectionId: 'courses', courses },
        });
      }
    } else if (key === 'languages') {
      const languages = parseLanguagesLines(nonEmpty);
      if (languages.length > 0) {
        blocks.push({
          id: createId('blk'),
          sectionId: 'languages',
          sourceTag,
          confidence: Math.max(75, baseConfidence - 3),
          itemCount: languages.length,
          preview: languages
            .map((l) => (l.proficiency ? `${l.name} (${l.proficiency})` : l.name))
            .join(', '),
          payload: { sectionId: 'languages', languages },
        });
      }
    } else if (key === 'additional') {
      const items = nonEmpty.map(stripBullet).filter(Boolean);
      blocks.push({
        id: createId('blk'),
        sectionId: 'additional',
        sourceTag,
        confidence: Math.max(70, baseConfidence - 5),
        itemCount: items.length,
        preview: items.slice(0, 2).join(' · '),
        payload: { sectionId: 'additional', additional: { text: '', items } },
      });
    }
  }

  return { rawText, blocks };
}
