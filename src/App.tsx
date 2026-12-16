import React, { useEffect, useState } from 'react';
import { TopBar, type MobileViewTab } from './components/TopBar';
import { EditorPanel } from './components/editor/EditorPanel';
import { PreviewDesk } from './components/preview/PreviewDesk';
import { ThemeDrawer } from './components/themes/ThemeDrawer';
import { ImportModal } from './components/import/ImportModal';
import { LanguageModal } from './components/settings/LanguageModal';
import { AboutModal } from './components/about/AboutModal';
import { exportElementToPdf } from './core/export/pdfExporter';
import { useResumeStore } from './core/store/useResumeStore';

export const App: React.FC = () => {
  const uiLocale = useResumeStore((s) => s.uiLocale);
  const paperSize = useResumeStore((s) => s.customization.paperSize);
  const density = useResumeStore((s) => s.customization.density);
  const fullName = useResumeStore((s) => s.resume.contact.fullName);
  const undo = useResumeStore((s) => s.undo);
  const redo = useResumeStore((s) => s.redo);

  const [mobileTab, setMobileTab] = useState<MobileViewTab>('editor');
  const [themesOpen, setThemesOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importTab, setImportTab] = useState<'file' | 'paste'>('file');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // Sync <html lang> with active interface language
  useEffect(() => {
    document.documentElement.lang = uiLocale;
  }, [uiLocale]);

  // Inject dynamic @page size & vertical margins for A4 vs US Letter printing
  useEffect(() => {
    const styleId = 'lino-dynamic-page-size';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    const verticalMargin =
      density === 'compact' ? '10mm' : density === 'comfortable' ? '18mm' : '14mm';
    styleEl.textContent = `@page { size: ${paperSize === 'letter' ? 'letter' : 'A4'}; margin: ${verticalMargin} 0; }`;
  }, [paperSize, density]);

  // Undo / Redo keyboard shortcuts outside text inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isEditable) return;

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;

      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (
        (e.key.toLowerCase() === 'z' && e.shiftKey) ||
        e.key.toLowerCase() === 'y'
      ) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const handleOpenImport = (tab: 'file' | 'paste' = 'file') => {
    setImportTab(tab);
    setImportOpen(true);
  };

  const handlePrint = () => {
    const originalTitle = document.title;
    const cleanName = fullName.trim().replace(/\s+/g, ' ');
    if (cleanName) {
      document.title = `${cleanName} — Resume`;
    }
    window.print();
    setTimeout(() => {
      document.title = originalTitle;
    }, 300);
  };

  const handleExportPdf = async () => {
    const sheetEl = document.querySelector<HTMLElement>('[data-print-sheet]');
    if (!sheetEl || isExportingPdf) return;

    setIsExportingPdf(true);
    try {
      const cleanName = fullName.trim().replace(/\s+/g, ' ');
      await exportElementToPdf(sheetEl, {
        fileName: cleanName ? `${cleanName} — Resume` : 'resume',
        paperSize,
        density,
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-desk text-on-surface">
      <TopBar
        mobileTab={mobileTab}
        onChangeMobileTab={setMobileTab}
        onOpenImport={handleOpenImport}
        onOpenThemes={() => setThemesOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAbout={() => setAboutOpen(true)}
        onExportPdf={() => void handleExportPdf()}
        onPrint={handlePrint}
        isExportingPdf={isExportingPdf}
      />

      {/* Desktop Split-Screen & Mobile Tabbed Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Editor Pane (Always shown on desktop; shown on mobile 'editor' tab) */}
        <div
          data-no-print
          className={`${mobileTab === 'editor' ? 'block' : 'hidden'} lg:block`}
        >
          <EditorPanel
            onOpenImport={handleOpenImport}
            onOpenAbout={() => setAboutOpen(true)}
          />
        </div>

        {/* Preview Pane (Always shown on desktop; shown on mobile 'preview' tab; always active for print) */}
        <div
          className={`${
            mobileTab === 'preview' ? 'flex' : 'hidden'
          } lg:flex flex-1 min-w-0 print:flex`}
        >
          <PreviewDesk
            onOpenThemes={() => {
              if (window.innerWidth < 1024) {
                setMobileTab('themes');
              } else {
                setThemesOpen(true);
              }
            }}
          />
        </div>

        {/* Mobile Inline Themes Tab */}
        <div
          data-no-print
          className={`${mobileTab === 'themes' ? 'block' : 'hidden'} lg:hidden bg-surface`}
        >
          <ThemeDrawer inline />
        </div>
      </main>

      {/* Desktop Slide-over Theme Drawer */}
      <ThemeDrawer isOpen={themesOpen} onClose={() => setThemesOpen(false)} />

      {/* Modals */}
      <ImportModal
        isOpen={importOpen}
        initialTab={importTab}
        onClose={() => setImportOpen(false)}
      />
      <LanguageModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
      <AboutModal
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
      />
    </div>
  );
};

export default App;
