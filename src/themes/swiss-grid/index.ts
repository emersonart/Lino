import manifest from './manifest.json';
import { SwissGridLayout } from './ThemeLayout';
import { defineTheme, type ThemeManifest } from '../types';

export default defineTheme({
  manifest: manifest as ThemeManifest,
  Component: SwissGridLayout,
});
