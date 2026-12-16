import type React from 'react';
import type {
  DensityOption,
  PhotoShapeOption,
  ResumeDocument,
  SectionId,
  ThemeCustomization,
} from '../core/types/resume';

export type ThemeLayoutType = 'two-column-rail' | 'sidebar' | 'single-column' | 'technical-grid';

export interface ThemeAccentPreset {
  label: string;
  value: string;
}

export interface ThemeColorSlot {
  key: string;
  label: string;
  labels?: Record<string, string>;
  defaultValue: string;
  presets?: ThemeAccentPreset[];
}

export interface ThemeManifest {
  id: string;
  name: string;
  description: string;
  author: string;
  version: string;
  tags: string[];
  layoutType: ThemeLayoutType;
  supportsPhoto: boolean;
  defaultPhotoShape: PhotoShapeOption;
  defaultAccent: string;
  defaultDensity: DensityOption;
  defaultShowSectionNumbers: boolean;
  accentPresets: ThemeAccentPreset[];
  colorSlots?: ThemeColorSlot[];
}

export interface ThemeRenderProps {
  resume: ResumeDocument;
  customization: ThemeCustomization;
  getHeading: (sectionId: SectionId) => string;
  formatRange: (start?: string, end?: string, current?: boolean) => string;
  visibleSections: SectionId[];
}

export interface ThemeDefinition {
  manifest: ThemeManifest;
  Component: React.FC<ThemeRenderProps>;
}

export function defineTheme(definition: ThemeDefinition): ThemeDefinition {
  return definition;
}
