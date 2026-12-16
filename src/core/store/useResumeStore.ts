import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  DEFAULT_SECTION_ORDER,
  type AdditionalSectionData,
  type BuiltInSectionsData,
  type ContactInfo,
  type CourseItem,
  type CustomSection,
  type CustomSectionId,
  type CustomSectionItem,
  type DateFormatOption,
  type EducationItem,
  type ExperienceItem,
  type LanguageItem,
  type LinoProjectFile,
  type ProjectItem,
  type ResumeDocument,
  type SectionId,
  type SkillGroup,
  type ThemeCustomization,
} from '../types/resume';
import {
  DEFAULT_CUSTOMIZATION,
  createBlankResume,
  getSampleResume,
} from '../data/sampleResumes';
import { createId } from '../utils/id';
import {
  isSafeHexColor,
  isSafeImageDataUrl,
  isSafeObjectKey,
  sanitizeImportedProject,
} from '../utils/sanitize';

export interface ParsedBlockToApply {
  sectionId: SectionId;
  contact?: Partial<ContactInfo>;
  summary?: string;
  experience?: ExperienceItem[];
  projects?: ProjectItem[];
  skills?: SkillGroup[];
  education?: EducationItem[];
  courses?: CourseItem[];
  languages?: LanguageItem[];
  additional?: AdditionalSectionData;
}

interface ResumeStoreState {
  uiLocale: string;
  resume: ResumeDocument;
  customization: ThemeCustomization;
  historyPast: ResumeDocument[];
  historyFuture: ResumeDocument[];

  // UI & Locale settings
  setUiLocale: (locale: string) => void;
  setResumeLocale: (locale: string) => void;
  setDateFormat: (format: DateFormatOption) => void;
  setPresentLabel: (label: string) => void;

  // Customization
  updateCustomization: (patch: Partial<ThemeCustomization>) => void;
  setThemeColorSlot: (themeId: string, slotKey: string, value: string) => void;
  resetThemeColorSlots: (themeId: string) => void;

  // History
  undo: () => void;
  redo: () => void;

  // Document-level actions
  loadSample: (locale?: string) => void;
  resetBlank: () => void;
  exportProjectFile: () => LinoProjectFile;
  importProjectFile: (data: unknown) => boolean;

  // Section management
  moveSection: (fromIndex: number, toIndex: number) => void;
  toggleSectionVisibility: (id: SectionId) => void;
  setHeadingOverride: (id: SectionId, heading: string) => void;
  resetHeadingOverrides: () => void;

  // Custom sections
  addCustomSection: (title: string) => CustomSectionId;
  updateCustomSectionTitle: (id: CustomSectionId, title: string) => void;
  deleteCustomSection: (id: CustomSectionId) => void;
  addCustomSectionItem: (id: CustomSectionId) => void;
  updateCustomSectionItem: (
    sectionId: CustomSectionId,
    itemId: string,
    patch: Partial<CustomSectionItem>,
  ) => void;
  removeCustomSectionItem: (sectionId: CustomSectionId, itemId: string) => void;

  // Contact & built-in sections
  updateContact: (patch: Partial<ContactInfo>) => void;
  setSummary: (text: string) => void;
  setAdditional: (patch: Partial<AdditionalSectionData>) => void;
  setSectionItems: <K extends keyof Omit<BuiltInSectionsData, 'summary' | 'additional'>>(
    key: K,
    items: BuiltInSectionsData[K],
  ) => void;

  // Import parsed resume blocks
  applyParsedBlocks: (blocks: ParsedBlockToApply[], mode: 'merge' | 'replace') => void;
}

const MAX_HISTORY = 40;

function detectInitialLocale(): string {
  if (typeof navigator === 'undefined') return 'en';
  const lang = navigator.language || 'en';
  if (lang.toLowerCase().startsWith('pt')) return 'pt-BR';
  if (lang.toLowerCase().startsWith('es')) return 'es';
  return 'en';
}

function pushSnapshot(
  current: ResumeDocument,
  past: ResumeDocument[],
): { historyPast: ResumeDocument[]; historyFuture: ResumeDocument[] } {
  const nextPast = [...past, structuredClone(current)];
  if (nextPast.length > MAX_HISTORY) {
    nextPast.shift();
  }
  return { historyPast: nextPast, historyFuture: [] };
}

function touchResume(doc: ResumeDocument): ResumeDocument {
  return {
    ...doc,
    updatedAt: new Date().toISOString(),
  };
}

const initialLocale = detectInitialLocale();

export const useResumeStore = create<ResumeStoreState>()(
  persist(
    (set, get) => ({
      uiLocale: initialLocale,
      resume: getSampleResume(initialLocale),
      customization: { ...DEFAULT_CUSTOMIZATION },
      historyPast: [],
      historyFuture: [],

      setUiLocale: (uiLocale) => set({ uiLocale }),

      setResumeLocale: (locale) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({ ...state.resume, locale }),
        })),

      setDateFormat: (dateFormat) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({ ...state.resume, dateFormat }),
        })),

      setPresentLabel: (presentLabel) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({ ...state.resume, presentLabel }),
        })),

      updateCustomization: (patch) =>
        set((state) => ({
          customization: {
            ...state.customization,
            ...patch,
            accentColor:
              patch.accentColor !== undefined && !isSafeHexColor(patch.accentColor)
                ? state.customization.accentColor
                : (patch.accentColor ?? state.customization.accentColor),
          },
        })),

      setThemeColorSlot: (themeId, slotKey, value) =>
        set((state) => {
          if (
            !isSafeObjectKey(themeId) ||
            !isSafeObjectKey(slotKey) ||
            !isSafeHexColor(value)
          ) {
            return state;
          }
          const prevAll = state.customization.themeColors ?? {};
          const prevTheme = prevAll[themeId] ?? {};
          return {
            customization: {
              ...state.customization,
              themeColors: {
                ...prevAll,
                [themeId]: {
                  ...prevTheme,
                  [slotKey]: value.trim(),
                },
              },
            },
          };
        }),

      resetThemeColorSlots: (themeId) =>
        set((state) => {
          const nextAll = { ...(state.customization.themeColors ?? {}) };
          delete nextAll[themeId];
          return {
            customization: {
              ...state.customization,
              themeColors: nextAll,
            },
          };
        }),

      undo: () =>
        set((state) => {
          if (state.historyPast.length === 0) return state;
          const previous = state.historyPast[state.historyPast.length - 1];
          const remainingPast = state.historyPast.slice(0, -1);
          return {
            resume: previous,
            historyPast: remainingPast,
            historyFuture: [structuredClone(state.resume), ...state.historyFuture].slice(
              0,
              MAX_HISTORY,
            ),
          };
        }),

      redo: () =>
        set((state) => {
          if (state.historyFuture.length === 0) return state;
          const [next, ...restFuture] = state.historyFuture;
          return {
            resume: next,
            historyPast: [...state.historyPast, structuredClone(state.resume)].slice(
              -MAX_HISTORY,
            ),
            historyFuture: restFuture,
          };
        }),

      loadSample: (locale) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: getSampleResume(locale ?? state.uiLocale),
        })),

      resetBlank: () =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: createBlankResume(state.resume.locale),
        })),

      exportProjectFile: () => {
        const { resume, customization } = get();
        return {
          format: 'lino-resume',
          version: 1,
          exportedAt: new Date().toISOString(),
          resume: structuredClone(resume),
          customization: structuredClone(customization),
        };
      },

      importProjectFile: (data) => {
        const sanitized = sanitizeImportedProject(data, DEFAULT_CUSTOMIZATION);
        if (!sanitized) return false;
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume(sanitized.resume),
          customization: sanitized.customization,
        }));
        return true;
      },

      moveSection: (fromIndex, toIndex) =>
        set((state) => {
          const order = [...state.resume.sectionOrder];
          if (
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= order.length ||
            toIndex >= order.length ||
            fromIndex === toIndex
          ) {
            return state;
          }
          const [moved] = order.splice(fromIndex, 1);
          order.splice(toIndex, 0, moved);
          return {
            ...pushSnapshot(state.resume, state.historyPast),
            resume: touchResume({ ...state.resume, sectionOrder: order }),
          };
        }),

      toggleSectionVisibility: (id) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({
            ...state.resume,
            sectionVisibility: {
              ...state.resume.sectionVisibility,
              [id]: !(state.resume.sectionVisibility[id] ?? true),
            },
          }),
        })),

      setHeadingOverride: (id, heading) =>
        set((state) => {
          const nextOverrides = { ...state.resume.headingOverrides };
          if (heading.trim()) {
            nextOverrides[id] = heading;
          } else {
            delete nextOverrides[id];
          }
          return {
            ...pushSnapshot(state.resume, state.historyPast),
            resume: touchResume({ ...state.resume, headingOverrides: nextOverrides }),
          };
        }),

      resetHeadingOverrides: () =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({ ...state.resume, headingOverrides: {} }),
        })),

      addCustomSection: (title) => {
        const id: CustomSectionId = `custom:${createId('sec')}`;
        const newSection: CustomSection = {
          id,
          title: title.trim() || 'Custom Section',
          items: [
            {
              id: createId('citem'),
              title: '',
              subtitle: '',
              period: '',
              description: '',
            },
          ],
        };
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({
            ...state.resume,
            customSections: [...state.resume.customSections, newSection],
            sectionOrder: [...state.resume.sectionOrder, id],
            sectionVisibility: {
              ...state.resume.sectionVisibility,
              [id]: true,
            },
          }),
        }));
        return id;
      },

      updateCustomSectionTitle: (id, title) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({
            ...state.resume,
            customSections: state.resume.customSections.map((sec) =>
              sec.id === id ? { ...sec, title } : sec,
            ),
          }),
        })),

      deleteCustomSection: (id) =>
        set((state) => {
          const nextVisibility = { ...state.resume.sectionVisibility };
          delete nextVisibility[id];
          const nextOverrides = { ...state.resume.headingOverrides };
          delete nextOverrides[id];
          return {
            ...pushSnapshot(state.resume, state.historyPast),
            resume: touchResume({
              ...state.resume,
              customSections: state.resume.customSections.filter((sec) => sec.id !== id),
              sectionOrder: state.resume.sectionOrder.filter((item) => item !== id),
              sectionVisibility: nextVisibility,
              headingOverrides: nextOverrides,
            }),
          };
        }),

      addCustomSectionItem: (id) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({
            ...state.resume,
            customSections: state.resume.customSections.map((sec) =>
              sec.id === id
                ? {
                    ...sec,
                    items: [
                      ...sec.items,
                      {
                        id: createId('citem'),
                        title: '',
                        subtitle: '',
                        period: '',
                        description: '',
                      },
                    ],
                  }
                : sec,
            ),
          }),
        })),

      updateCustomSectionItem: (sectionId, itemId, patch) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({
            ...state.resume,
            customSections: state.resume.customSections.map((sec) =>
              sec.id === sectionId
                ? {
                    ...sec,
                    items: sec.items.map((item) =>
                      item.id === itemId ? { ...item, ...patch } : item,
                    ),
                  }
                : sec,
            ),
          }),
        })),

      removeCustomSectionItem: (sectionId, itemId) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({
            ...state.resume,
            customSections: state.resume.customSections.map((sec) =>
              sec.id === sectionId
                ? {
                    ...sec,
                    items: sec.items.filter((item) => item.id !== itemId),
                  }
                : sec,
            ),
          }),
        })),

      updateContact: (patch) =>
        set((state) => {
          const nextPatch = { ...patch };
          if (nextPatch.photo && !isSafeImageDataUrl(nextPatch.photo.dataUrl)) {
            nextPatch.photo = null;
          }
          return {
            ...pushSnapshot(state.resume, state.historyPast),
            resume: touchResume({
              ...state.resume,
              contact: { ...state.resume.contact, ...nextPatch },
            }),
          };
        }),

      setSummary: (text) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({
            ...state.resume,
            sections: {
              ...state.resume.sections,
              summary: { text },
            },
          }),
        })),

      setAdditional: (patch) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({
            ...state.resume,
            sections: {
              ...state.resume.sections,
              additional: { ...state.resume.sections.additional, ...patch },
            },
          }),
        })),

      setSectionItems: (key, items) =>
        set((state) => ({
          ...pushSnapshot(state.resume, state.historyPast),
          resume: touchResume({
            ...state.resume,
            sections: {
              ...state.resume.sections,
              [key]: items,
            },
          }),
        })),

      applyParsedBlocks: (blocks, mode) =>
        set((state) => {
          const base =
            mode === 'replace'
              ? createBlankResume(state.resume.locale)
              : structuredClone(state.resume);

          // Keep photo if replacing unless contact overrides it
          if (mode === 'replace' && state.resume.contact.photo) {
            base.contact.photo = state.resume.contact.photo;
          }

          for (const block of blocks) {
            if (block.sectionId === 'contact' && block.contact) {
              const incoming = block.contact;
              base.contact = {
                ...base.contact,
                fullName: incoming.fullName || base.contact.fullName,
                headline: incoming.headline || base.contact.headline,
                email: incoming.email || base.contact.email,
                phone: incoming.phone || base.contact.phone,
                location: incoming.location || base.contact.location,
                links:
                  incoming.links && incoming.links.length > 0
                    ? mode === 'merge'
                      ? [
                          ...base.contact.links,
                          ...incoming.links.filter(
                            (l) => !base.contact.links.some((b) => b.url === l.url),
                          ),
                        ]
                      : incoming.links
                    : base.contact.links,
              };
              base.sectionVisibility.contact = true;
            }

            if (block.sectionId === 'summary' && block.summary !== undefined) {
              base.sections.summary.text =
                mode === 'merge' && base.sections.summary.text.trim()
                  ? `${base.sections.summary.text.trim()}\n\n${block.summary.trim()}`
                  : block.summary.trim();
              base.sectionVisibility.summary = true;
            }

            if (block.sectionId === 'experience' && block.experience) {
              base.sections.experience =
                mode === 'merge'
                  ? [...block.experience, ...base.sections.experience]
                  : block.experience;
              base.sectionVisibility.experience = true;
            }

            if (block.sectionId === 'projects' && block.projects) {
              base.sections.projects =
                mode === 'merge'
                  ? [...block.projects, ...base.sections.projects]
                  : block.projects;
              base.sectionVisibility.projects = true;
            }

            if (block.sectionId === 'skills' && block.skills) {
              base.sections.skills =
                mode === 'merge'
                  ? [...base.sections.skills, ...block.skills]
                  : block.skills;
              base.sectionVisibility.skills = true;
            }

            if (block.sectionId === 'education' && block.education) {
              base.sections.education =
                mode === 'merge'
                  ? [...block.education, ...base.sections.education]
                  : block.education;
              base.sectionVisibility.education = true;
            }

            if (block.sectionId === 'courses' && block.courses) {
              base.sections.courses =
                mode === 'merge'
                  ? [...base.sections.courses, ...block.courses]
                  : block.courses;
              base.sectionVisibility.courses = true;
            }

            if (block.sectionId === 'languages' && block.languages) {
              base.sections.languages =
                mode === 'merge'
                  ? [...base.sections.languages, ...block.languages]
                  : block.languages;
              base.sectionVisibility.languages = true;
            }

            if (block.sectionId === 'additional' && block.additional) {
              base.sections.additional = {
                text:
                  mode === 'merge' && base.sections.additional.text
                    ? `${base.sections.additional.text}\n${block.additional.text}`.trim()
                    : block.additional.text,
                items:
                  mode === 'merge'
                    ? [...base.sections.additional.items, ...block.additional.items]
                    : block.additional.items,
              };
              base.sectionVisibility.additional = true;
            }
          }

          // Ensure sectionOrder contains all default sections
          for (const id of DEFAULT_SECTION_ORDER) {
            if (!base.sectionOrder.includes(id)) {
              base.sectionOrder.push(id);
            }
          }

          return {
            ...pushSnapshot(state.resume, state.historyPast),
            resume: touchResume(base),
          };
        }),
    }),
    {
      name: 'lino-resume-workspace-v1',
      partialize: (state) => ({
        uiLocale: state.uiLocale,
        resume: state.resume,
        customization: state.customization,
      }),
    },
  ),
);
