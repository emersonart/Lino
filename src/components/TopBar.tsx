import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileDown,
  FileText,
  FolderOpen,
  Globe,
  Info,
  Loader2,
  Palette,
  Printer,
  Redo2,
  RotateCcw,
  ScanText,
  Sparkles,
  Star,
  Undo2,
  ChevronDown,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PROJECT_META } from '../core/config/project';
import { useGitHubStats } from '../core/hooks/useGitHubStats';
import { useResumeStore } from '../core/store/useResumeStore';
import { useTranslation } from '../i18n/useTranslation';

export type MobileViewTab = 'editor' | 'preview' | 'themes';

interface TopBarProps {
  mobileTab: MobileViewTab;
  onChangeMobileTab: (tab: MobileViewTab) => void;
  onOpenImport: (initialTab?: 'file' | 'paste') => void;
  onOpenThemes: () => void;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
  onExportPdf: () => void;
  onPrint: () => void;
  isExportingPdf?: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  mobileTab,
  onChangeMobileTab,
  onOpenImport,
  onOpenThemes,
  onOpenSettings,
  onOpenAbout,
  onExportPdf,
  onPrint,
  isExportingPdf = false,
}) => {
  const { t, localeMeta } = useTranslation();
  const { stars } = useGitHubStats();
  const historyPast = useResumeStore((s) => s.historyPast);
  const historyFuture = useResumeStore((s) => s.historyFuture);
  const undo = useResumeStore((s) => s.undo);
  const redo = useResumeStore((s) => s.redo);
  const exportProjectFile = useResumeStore((s) => s.exportProjectFile);
  const importProjectFile = useResumeStore((s) => s.importProjectFile);
  const loadSample = useResumeStore((s) => s.loadSample);
  const resetBlank = useResumeStore((s) => s.resetBlank);

  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const fileMenuRef = useRef<HTMLDivElement>(null);
  const projectFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (fileMenuRef.current && !fileMenuRef.current.contains(e.target as Node)) {
        setFileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSaveProject = () => {
    const payload = exportProjectFile();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (payload.resume.contact.fullName || 'resume')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.href = url;
    a.download = `${safeName || 'resume'}.lino.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFileMenuOpen(false);
  };

  const handleOpenProject = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      importProjectFile(parsed);
    } catch {
      // Ignore malformed JSON silently
    }
    setFileMenuOpen(false);
  };

  return (
    <header data-no-print className="bg-surface border-b border-outline sticky top-0 z-30">
      {/* Main Bar (56px) */}
      <div className="h-14 px-3 lg:px-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenAbout}
            title={t('ui.about.title')}
            className="cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <BrandLogo />
          </button>
          <div className="hidden lg:flex items-center gap-1 pl-3 border-l border-outline">
            <button
              type="button"
              onClick={() => onOpenImport('file')}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 bg-surface text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong hover:bg-surface-muted transition-colors duration-100 cursor-pointer"
            >
              <ScanText className="w-4 h-4 text-accent" />
              <span>{t('ui.topBar.import')}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenImport('paste')}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 bg-surface text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong hover:bg-surface-muted transition-colors duration-100 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-text-secondary" />
              <span>{t('ui.topBar.pasteText')}</span>
            </button>

            <button
              type="button"
              onClick={onOpenThemes}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 bg-surface text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong hover:bg-surface-muted transition-colors duration-100 cursor-pointer"
            >
              <Palette className="w-4 h-4 text-text-secondary" />
              <span>{t('ui.topBar.themes')}</span>
            </button>

            <div className="relative" ref={fileMenuRef}>
              <button
                type="button"
                onClick={() => setFileMenuOpen((v) => !v)}
                aria-expanded={fileMenuOpen}
                className="inline-flex items-center gap-1 px-2.5 h-8 bg-surface text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong hover:bg-surface-muted transition-colors duration-100 cursor-pointer"
              >
                <span>{t('ui.topBar.file')}</span>
                <ChevronDown className="w-3.5 h-3.5 text-text-secondary" />
              </button>

              {fileMenuOpen && (
                <div className="absolute left-0 top-10 w-52 bg-surface border border-outline-strong rounded z-50 py-1">
                  <button
                    type="button"
                    onClick={handleSaveProject}
                    className="w-full px-3 py-2 text-left text-body-sm text-on-surface hover:bg-surface-muted flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileDown className="w-4 h-4 text-text-secondary" />
                    <span>{t('ui.topBar.saveFile')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => projectFileInputRef.current?.click()}
                    className="w-full px-3 py-2 text-left text-body-sm text-on-surface hover:bg-surface-muted flex items-center gap-2.5 cursor-pointer"
                  >
                    <FolderOpen className="w-4 h-4 text-text-secondary" />
                    <span>{t('ui.topBar.openFile')}</span>
                  </button>
                  <div className="my-1 border-t border-outline" />
                  <button
                    type="button"
                    onClick={() => {
                      loadSample();
                      setFileMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-body-sm text-on-surface hover:bg-surface-muted flex items-center gap-2.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-text-secondary" />
                    <span>{t('ui.topBar.loadSample')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFileMenuOpen(false);
                      onPrint();
                    }}
                    className="w-full px-3 py-2 text-left text-body-sm text-on-surface hover:bg-surface-muted flex items-center gap-2.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-text-secondary" />
                    <span>{t('ui.topBar.print')}</span>
                  </button>
                  <div className="my-1 border-t border-outline" />
                  <button
                    type="button"
                    onClick={() => {
                      resetBlank();
                      setFileMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-body-sm text-on-surface hover:bg-surface-muted flex items-center gap-2.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 text-text-secondary" />
                    <span>{t('ui.topBar.startBlank')}</span>
                  </button>
                  <div className="my-1 border-t border-outline" />
                  <button
                    type="button"
                    onClick={() => {
                      setFileMenuOpen(false);
                      onOpenAbout();
                    }}
                    className="w-full px-3 py-2 text-left text-body-sm text-on-surface hover:bg-surface-muted flex items-center gap-2.5 cursor-pointer"
                  >
                    <Info className="w-4 h-4 text-text-secondary" />
                    <span>{t('ui.about.title')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 lg:gap-2">
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={undo}
              disabled={historyPast.length === 0}
              title={t('ui.topBar.undo')}
              aria-label={t('ui.topBar.undo')}
              className="inline-flex items-center justify-center w-8 h-8 bg-surface text-text-secondary border border-outline rounded hover:text-on-surface hover:border-outline-strong disabled:opacity-40 disabled:pointer-events-none transition-colors duration-100 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={historyFuture.length === 0}
              title={t('ui.topBar.redo')}
              aria-label={t('ui.topBar.redo')}
              className="inline-flex items-center justify-center w-8 h-8 bg-surface text-text-secondary border border-outline rounded hover:text-on-surface hover:border-outline-strong disabled:opacity-40 disabled:pointer-events-none transition-colors duration-100 cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <a
            href={PROJECT_META.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={t('ui.about.starOnGithub')}
            aria-label={t('ui.about.starOnGithub')}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 h-9 lg:h-8 bg-surface text-on-surface border border-outline rounded hover:border-outline-strong hover:bg-surface-muted transition-colors duration-100 group"
          >
            <Star className="w-3.5 h-3.5 text-text-secondary group-hover:text-accent transition-colors duration-100" />
            <span className="hidden xl:inline text-label-lg font-medium">
              {t('ui.about.starShort')}
            </span>
            {stars !== null && (
              <span className="font-mono text-mono-sm text-text-secondary tabular-nums xl:border-l xl:border-outline xl:pl-1.5">
                {stars}
              </span>
            )}
          </a>

          <button
            type="button"
            onClick={onOpenSettings}
            title={t('ui.topBar.language')}
            className="inline-flex items-center gap-1.5 px-2.5 h-9 lg:h-8 bg-surface text-on-surface border border-outline rounded font-mono text-mono-md hover:border-outline-strong hover:bg-surface-muted transition-colors duration-100 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-text-secondary" />
            <span>{localeMeta.shortCode}</span>
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-1.5 px-3 lg:px-4 h-9 lg:h-8 bg-primary text-on-primary rounded text-label-lg font-medium hover:bg-primary/90 active:translate-y-px disabled:opacity-70 disabled:pointer-events-none transition-colors duration-100 cursor-pointer"
          >
            {isExportingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>
              {isExportingPdf
                ? t('ui.topBar.exportingPdf')
                : t('ui.topBar.exportPdf')}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Segmented Navigation (3 tabs: Editor / Preview / Themes) */}
      <div className="lg:hidden grid grid-cols-3 border-t border-outline bg-surface-muted">
        {(
          [
            { id: 'editor', idx: '01', label: t('ui.mobileTabs.editor') },
            { id: 'preview', idx: '02', label: t('ui.mobileTabs.preview') },
            { id: 'themes', idx: '03', label: t('ui.mobileTabs.themes') },
          ] as const
        ).map((tab) => {
          const active = mobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeMobileTab(tab.id)}
              className={`h-11 flex items-center justify-center gap-1.5 text-label-lg font-medium border-r last:border-r-0 border-outline transition-colors duration-100 ${
                active
                  ? 'bg-surface text-on-surface border-b-2 border-b-accent'
                  : 'text-text-secondary hover:text-on-surface'
              }`}
            >
              <span
                className={`font-mono text-mono-sm ${
                  active ? 'text-accent' : 'text-text-secondary'
                }`}
              >
                {tab.idx}
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <input
        ref={projectFileInputRef}
        type="file"
        accept=".json,.lino.json"
        className="hidden"
        onChange={handleOpenProject}
      />
    </header>
  );
};
