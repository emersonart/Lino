export type BuiltInSectionId =
  | 'contact'
  | 'summary'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'courses'
  | 'languages'
  | 'additional';

export type CustomSectionId = `custom:${string}`;

export type SectionId = BuiltInSectionId | CustomSectionId;

export type DateFormatOption = 'yyyy' | 'mm_yyyy' | 'dd_mm_yyyy';

export type PaperSize = 'a4' | 'letter';

export type DensityOption = 'compact' | 'standard' | 'comfortable';

export type FontScaleOption = 'sm' | 'md' | 'lg';

export type PhotoShapeOption = 'square' | 'rounded' | 'circle';

export interface ResumeLink {
  id: string;
  label: string;
  url: string;
}

export interface ResumePhoto {
  dataUrl: string;
  alt?: string;
}

export interface ContactInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  photo: ResumePhoto | null;
  links: ResumeLink[];
}

export interface SummarySectionData {
  text: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  highlights: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  url: string;
  period: string;
  description: string;
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  notes: string;
}

export interface CourseItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  url: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  proficiency: string;
}

export interface AdditionalSectionData {
  text: string;
  items: string[];
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  description: string;
}

export interface CustomSection {
  id: CustomSectionId;
  title: string;
  items: CustomSectionItem[];
}

export interface BuiltInSectionsData {
  summary: SummarySectionData;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  education: EducationItem[];
  courses: CourseItem[];
  languages: LanguageItem[];
  additional: AdditionalSectionData;
}

export interface ResumeDocument {
  version: 1;
  id: string;
  updatedAt: string;
  locale: string;
  dateFormat: DateFormatOption;
  presentLabel?: string;
  contact: ContactInfo;
  sections: BuiltInSectionsData;
  sectionOrder: SectionId[];
  sectionVisibility: Record<SectionId, boolean>;
  headingOverrides: Partial<Record<SectionId, string>>;
  customSections: CustomSection[];
}

export interface ThemeCustomization {
  themeId: string;
  paperSize: PaperSize;
  density: DensityOption;
  accentColor: string;
  fontScale: FontScaleOption;
  showSectionNumbers: boolean;
  showPhoto: boolean;
  photoShape: PhotoShapeOption;
  themeColors?: Record<string, Record<string, string>>;
}

export interface LinoProjectFile {
  format: 'lino-resume';
  version: 1;
  exportedAt: string;
  resume: ResumeDocument;
  customization: ThemeCustomization;
}

export const DEFAULT_SECTION_ORDER: BuiltInSectionId[] = [
  'contact',
  'summary',
  'experience',
  'projects',
  'skills',
  'education',
  'courses',
  'languages',
  'additional',
];

export function isCustomSectionId(id: SectionId): id is CustomSectionId {
  return id.startsWith('custom:');
}
