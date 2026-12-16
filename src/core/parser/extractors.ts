export type ExtractionSource = 'pdf' | 'ocr' | 'txt';

export interface ExtractionResult {
  text: string;
  source: ExtractionSource;
  pageCount: number;
  confidence: number;
}

export interface ExtractionProgress {
  phase: 'reading' | 'ocr';
  progress: number; // 0 to 100
}

export type OcrLanguageCode = 'eng' | 'por' | 'spa';

export function mapLocaleToOcrLang(locale: string): OcrLanguageCode {
  if (locale.toLowerCase().startsWith('pt')) return 'por';
  if (locale.toLowerCase().startsWith('es')) return 'spa';
  return 'eng';
}

export async function extractTextFromPlainFile(file: File): Promise<ExtractionResult> {
  const text = await file.text();
  return {
    text,
    source: 'txt',
    pageCount: 1,
    confidence: 100,
  };
}

export async function extractTextFromImage(
  file: File | Blob | HTMLCanvasElement,
  ocrLang: OcrLanguageCode = 'eng',
  onProgress?: (info: ExtractionProgress) => void,
): Promise<ExtractionResult> {
  const { createWorker } = await import('tesseract.js');
  onProgress?.({ phase: 'ocr', progress: 5 });

  const worker = await createWorker(ocrLang, 1, {
    logger: (msg) => {
      if (typeof msg.progress === 'number') {
        onProgress?.({
          phase: 'ocr',
          progress: Math.min(99, Math.max(10, Math.round(msg.progress * 100))),
        });
      }
    },
  });

  try {
    const result = await worker.recognize(file);
    onProgress?.({ phase: 'ocr', progress: 100 });
    return {
      text: result.data.text || '',
      source: 'ocr',
      pageCount: 1,
      confidence: Math.round(result.data.confidence || 80),
    };
  } finally {
    await worker.terminate();
  }
}

export async function extractTextFromPdf(
  file: File,
  ocrLang: OcrLanguageCode = 'eng',
  onProgress?: (info: ExtractionProgress) => void,
): Promise<ExtractionResult> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  onProgress?.({ phase: 'reading', progress: 10 });
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buffer }).promise;
  const pageCount = pdf.numPages;

  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    // Reconstruct lines using Y coordinate jumps
    const lines: string[] = [];
    let currentLine: string[] = [];
    let lastY: number | null = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = Array.isArray(item.transform) ? item.transform[5] : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.length > 0) {
          lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
          currentLine = [];
        }
      }
      if (item.str.trim()) {
        currentLine.push(item.str);
      }
      if (y !== null) {
        lastY = y;
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
    }

    pageTexts.push(lines.join('\n'));
    onProgress?.({
      phase: 'reading',
      progress: Math.round((pageNum / pageCount) * 85),
    });
  }

  const combinedText = pageTexts.join('\n\n').trim();

  // If the PDF is scanned (sparse or empty embedded text), fall back to OCR on rendered pages
  if (combinedText.length < pageCount * 40 && typeof document !== 'undefined') {
    const maxOcrPages = Math.min(pageCount, 4);
    const ocrTexts: string[] = [];
    let confidenceSum = 0;

    for (let pageNum = 1; pageNum <= maxOcrPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      const pageOcr = await extractTextFromImage(canvas, ocrLang, (sub) => {
        const base = ((pageNum - 1) / maxOcrPages) * 100;
        const slice = sub.progress / maxOcrPages;
        onProgress?.({
          phase: 'ocr',
          progress: Math.min(99, Math.round(base + slice)),
        });
      });

      ocrTexts.push(pageOcr.text);
      confidenceSum += pageOcr.confidence;
    }

    onProgress?.({ phase: 'ocr', progress: 100 });
    return {
      text: ocrTexts.join('\n\n').trim(),
      source: 'ocr',
      pageCount,
      confidence: Math.round(confidenceSum / Math.max(1, ocrTexts.length)),
    };
  }

  onProgress?.({ phase: 'reading', progress: 100 });
  return {
    text: combinedText,
    source: 'pdf',
    pageCount,
    confidence: 98,
  };
}
