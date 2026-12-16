import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  FileText,
  FileUp,
  ScanText,
  X,
} from 'lucide-react';
import {
  extractTextFromImage,
  extractTextFromPdf,
  extractTextFromPlainFile,
  mapLocaleToOcrLang,
  type OcrLanguageCode,
} from '../../core/parser/extractors';
import {
  parseResumeText,
  type DetectedResumeBlock,
} from '../../core/parser/resumeParser';
import { useResumeStore } from '../../core/store/useResumeStore';
import { MAX_IMPORT_FILE_BYTES } from '../../core/utils/sanitize';
import { getResumeHeading } from '../../i18n/registry';
import { useTranslation } from '../../i18n/useTranslation';

interface ImportModalProps {
  isOpen: boolean;
  initialTab?: 'file' | 'paste';
  onClose: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  initialTab = 'file',
  onClose,
}) => {
  const { t, uiLocale } = useTranslation();
  const resume = useResumeStore((s) => s.resume);
  const applyParsedBlocks = useResumeStore((s) => s.applyParsedBlocks);
  const importProjectFile = useResumeStore((s) => s.importProjectFile);

  const [activeTab, setActiveTab] = useState<'file' | 'paste'>(initialTab);
  const [ocrLang, setOcrLang] = useState<OcrLanguageCode>(() =>
    mapLocaleToOcrLang(uiLocale),
  );
  const [rawText, setRawText] = useState('');
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    size: number;
    pages: number;
    confidence: number;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPhase, setProgressPhase] = useState<'reading' | 'ocr'>('reading');
  const [progressPct, setProgressPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<DetectedResumeBlock[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [mergeMode, setMergeMode] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setErrorMsg(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const setDetectedResult = (resultBlocks: DetectedResumeBlock[]) => {
    setBlocks(resultBlocks);
    setSelectedIds(new Set(resultBlocks.map((b) => b.id)));
  };

  const handleFileSelected = async (file: File) => {
    setErrorMsg(null);
    setBlocks([]);
    setFileInfo(null);

    if (file.size > MAX_IMPORT_FILE_BYTES) {
      setErrorMsg(t('ui.importModal.invalidProject'));
      return;
    }

    const lower = file.name.toLowerCase();

    // Support saved .lino.json project files directly
    if (lower.endsWith('.json')) {
      try {
        const text = await file.text();
        const json = JSON.parse(text);
        if (importProjectFile(json)) {
          onClose();
          return;
        }
        setErrorMsg(t('ui.importModal.invalidProject'));
      } catch {
        setErrorMsg(t('ui.importModal.invalidProject'));
      }
      return;
    }

    setIsProcessing(true);
    setProgressPhase(lower.endsWith('.pdf') ? 'reading' : 'ocr');
    setProgressPct(10);

    try {
      let extracted;
      if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
        extracted = await extractTextFromPdf(file, ocrLang, (p) => {
          setProgressPhase(p.phase);
          setProgressPct(p.progress);
        });
      } else if (
        file.type.startsWith('image/') ||
        /\.(png|jpe?g|webp|bmp)$/i.test(lower)
      ) {
        extracted = await extractTextFromImage(file, ocrLang, (p) => {
          setProgressPhase(p.phase);
          setProgressPct(p.progress);
        });
      } else {
        extracted = await extractTextFromPlainFile(file);
        setProgressPct(100);
      }

      setFileInfo({
        name: file.name,
        size: file.size,
        pages: extracted.pageCount,
        confidence: extracted.confidence,
      });
      setRawText(extracted.text);

      const parsed = parseResumeText(
        extracted.text,
        extracted.source,
        extracted.confidence,
      );
      setDetectedResult(parsed.blocks);
    } catch {
      setErrorMsg(t('ui.importModal.noSectionsFound'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAnalyzePaste = () => {
    setErrorMsg(null);
    if (!rawText.trim()) return;
    const parsed = parseResumeText(rawText, 'txt', 96);
    setDetectedResult(parsed.blocks);
  };

  const toggleBlock = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleApply = () => {
    const chosen = blocks.filter((b) => selectedIds.has(b.id)).map((b) => b.payload);
    if (chosen.length === 0) return;
    applyParsedBlocks(chosen, mergeMode ? 'merge' : 'replace');
    onClose();
  };

  return (
    <div
      data-no-print
      className="fixed inset-0 z-50 bg-primary/40 flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-surface border border-outline-strong rounded flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-outline flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex items-center px-2 py-0.5 bg-accent text-on-accent rounded-sm font-mono text-mono-sm mt-0.5">
              OCR
            </span>
            <div>
              <h2 className="font-headline text-headline-md font-semibold text-on-surface">
                {t('ui.importModal.title')}
              </h2>
              <p className="text-body-sm text-text-secondary mt-0.5">
                {t('ui.importModal.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('ui.importModal.cancel')}
            className="w-8 h-8 inline-flex items-center justify-center border border-outline rounded text-text-secondary hover:text-on-surface hover:border-outline-strong cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs & OCR Language */}
        <div className="px-5 py-2.5 border-b border-outline bg-surface-muted flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('file')}
              className={`inline-flex items-center gap-1.5 px-3 h-8 border rounded text-label-sm font-medium cursor-pointer ${
                activeTab === 'file'
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
              }`}
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>{t('ui.importModal.tabFile')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('paste')}
              className={`inline-flex items-center gap-1.5 px-3 h-8 border rounded text-label-sm font-medium cursor-pointer ${
                activeTab === 'paste'
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface text-on-surface border-outline hover:border-outline-strong'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t('ui.importModal.tabPaste')}</span>
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-label-sm text-text-secondary">
            <span>{t('ui.importModal.ocrLanguage')}</span>
            <select
              value={ocrLang}
              onChange={(e) => setOcrLang(e.target.value as OcrLanguageCode)}
              className="h-8 px-2 bg-surface text-on-surface border border-outline rounded text-label-sm focus:border-outline-strong focus:outline-none"
            >
              <option value="eng">English</option>
              <option value="por">Português</option>
              <option value="spa">Español</option>
            </select>
          </label>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {activeTab === 'file' ? (
            <div className="space-y-3">
              {!fileInfo && !isProcessing && (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const dropped = e.dataTransfer.files?.[0];
                    if (dropped) void handleFileSelected(dropped);
                  }}
                  className="border border-dashed border-outline-strong/40 bg-surface-muted/60 rounded p-6 text-center space-y-3"
                >
                  <ScanText className="w-7 h-7 text-accent mx-auto" />
                  <p className="text-body-sm text-text-secondary max-w-md mx-auto">
                    {t('ui.importModal.dropHint')}
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 h-9 bg-primary text-on-primary rounded text-label-lg font-medium hover:bg-primary/90 cursor-pointer"
                  >
                    <FileUp className="w-4 h-4" />
                    <span>{t('ui.importModal.chooseFile')}</span>
                  </button>
                </div>
              )}

              {isProcessing && (
                <div className="border border-outline bg-surface-muted p-4 rounded space-y-2">
                  <div className="flex items-center justify-between text-label-sm">
                    <span className="font-medium text-on-surface">
                      {progressPhase === 'ocr'
                        ? t('ui.importModal.ocrReading')
                        : t('ui.importModal.processing')}
                    </span>
                    <span className="font-mono text-mono-sm text-accent tabular-nums">
                      {progressPct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-outline rounded-none overflow-hidden">
                    <div
                      className="h-full bg-accent transition-all duration-150"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {fileInfo && !isProcessing && (
                <div className="border border-outline bg-surface-muted px-3.5 py-2.5 rounded flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-body-sm text-on-surface truncate">
                      {fileInfo.name}
                    </div>
                    <div className="font-mono text-mono-sm text-text-secondary mt-0.5">
                      {fileInfo.pages}p · {formatBytes(fileInfo.size)} ·{' '}
                      {t('ui.importModal.confidence', {
                        value: fileInfo.confidence,
                      })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 h-8 bg-surface text-on-surface border border-outline rounded text-label-sm font-medium hover:border-outline-strong cursor-pointer"
                  >
                    {t('ui.importModal.replaceFile')}
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,.json,.lino.json,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const chosen = e.target.files?.[0];
                  e.target.value = '';
                  if (chosen) void handleFileSelected(chosen);
                }}
              />
            </div>
          ) : (
            <div className="space-y-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm font-medium text-text-secondary">
                  {t('ui.importModal.pasteLabel')}
                </span>
                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder={t('ui.importModal.pastePlaceholder')}
                  rows={6}
                  className="w-full px-3 py-2.5 bg-surface text-on-surface border border-outline rounded font-body text-body-sm placeholder:text-text-secondary/60 focus:border-outline-strong focus:outline-none"
                />
              </label>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAnalyzePaste}
                  disabled={!rawText.trim()}
                  className="px-4 h-9 bg-primary text-on-primary rounded text-label-lg font-medium hover:bg-primary/90 disabled:opacity-40 cursor-pointer"
                >
                  {t('ui.importModal.analyzeText')}
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="border border-accent bg-accent/5 text-accent px-3.5 py-2.5 rounded text-body-sm">
              {errorMsg}
            </div>
          )}

          {/* Detected Sections Checklist */}
          {blocks.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-text-secondary">
                  {t('ui.importModal.detectedSections')}
                </span>
                <span className="font-mono text-mono-sm text-on-surface">
                  {selectedIds.size}/{blocks.length}
                </span>
              </div>

              <div className="border border-outline rounded divide-y divide-outline">
                {blocks.map((block) => {
                  const checked = selectedIds.has(block.id);
                  const heading = getResumeHeading(
                    resume.locale,
                    block.sectionId,
                    resume.headingOverrides,
                    resume.customSections,
                  );

                  return (
                    <label
                      key={block.id}
                      className="flex items-start gap-3 p-3 cursor-pointer hover:bg-surface-muted/50"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleBlock(block.id)}
                        className={`mt-0.5 w-4 h-4 rounded-xs border inline-flex items-center justify-center shrink-0 cursor-pointer ${
                          checked
                            ? 'bg-primary border-primary text-on-primary'
                            : 'bg-surface border-outline-strong/40'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-headline text-headline-sm font-semibold text-on-surface truncate">
                              {heading}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-xs font-mono text-mono-sm ${
                                block.sourceTag === 'OCR'
                                  ? 'bg-accent text-on-accent'
                                  : 'bg-surface-muted text-text-secondary border border-outline'
                              }`}
                            >
                              {block.sourceTag}
                            </span>
                          </div>
                          <span className="font-mono text-mono-sm text-text-secondary shrink-0">
                            {block.confidence}%
                          </span>
                        </div>
                        {block.preview && (
                          <p className="text-body-sm text-text-secondary mt-1 line-clamp-2">
                            {block.preview}
                          </p>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {!isProcessing && fileInfo && blocks.length === 0 && (
            <p className="text-body-sm text-text-secondary">
              {t('ui.importModal.noSectionsFound')}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-outline bg-surface-muted/50 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-body-sm text-on-surface cursor-pointer select-none">
            <input
              type="checkbox"
              checked={mergeMode}
              onChange={(e) => setMergeMode(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            <span>
              {mergeMode
                ? t('ui.importModal.mergeOption')
                : t('ui.importModal.replaceOption')}
            </span>
          </label>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 h-9 bg-surface text-on-surface border border-outline rounded text-label-lg font-medium hover:border-outline-strong cursor-pointer"
            >
              {t('ui.importModal.cancel')}
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={selectedIds.size === 0}
              className="px-4 h-9 bg-primary text-on-primary rounded text-label-lg font-medium hover:bg-primary/90 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              {t('ui.importModal.apply')} ({selectedIds.size})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
