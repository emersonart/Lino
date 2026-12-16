import manifest from './manifest.json';
import { AtlasSidebarLayout } from './ThemeLayout';
import { defineTheme, type ThemeManifest } from '../types';

export default defineTheme({
  manifest: manifest as ThemeManifest,
  Component: AtlasSidebarLayout,
});
