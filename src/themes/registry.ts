import type { ThemeDefinition } from './types';

interface ThemeModule {
  default?: ThemeDefinition;
}

// Auto-discover any theme folder in src/themes/<theme-id>/index.ts
const discoveredModules = import.meta.glob<ThemeModule>('./*/index.ts', {
  eager: true,
});

const BUILT_IN_PRIORITY = [
  'swiss-grid',
  'atlas-sidebar',
  'editorial-classic',
  'rams-mono',
];

function isValidTheme(candidate: unknown): candidate is ThemeDefinition {
  if (!candidate || typeof candidate !== 'object') return false;
  const def = candidate as Partial<ThemeDefinition>;
  return Boolean(
    def.manifest &&
      typeof def.manifest.id === 'string' &&
      typeof def.manifest.name === 'string' &&
      typeof def.Component === 'function',
  );
}

const collected: ThemeDefinition[] = [];

for (const mod of Object.values(discoveredModules)) {
  if (isValidTheme(mod.default)) {
    collected.push(mod.default);
  }
}

export const themes: ThemeDefinition[] = collected.sort((a, b) => {
  const ia = BUILT_IN_PRIORITY.indexOf(a.manifest.id);
  const ib = BUILT_IN_PRIORITY.indexOf(b.manifest.id);
  if (ia !== -1 && ib !== -1) return ia - ib;
  if (ia !== -1) return -1;
  if (ib !== -1) return 1;
  return a.manifest.name.localeCompare(b.manifest.name);
});

export function getThemeById(id: string): ThemeDefinition {
  return themes.find((t) => t.manifest.id === id) ?? themes[0];
}

export const defaultThemeId = themes[0]?.manifest.id ?? 'swiss-grid';
