import { toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { DensityOption, PaperSize } from '../types/resume';

export interface PageBlockMetrics {
  top: number;
  height: number;
  isHeading?: boolean;
}

export interface PdfExportOptions {
  fileName: string;
  paperSize: PaperSize;
  density?: DensityOption;
}

const PDF_PAPER_SPECS = {
  a4: {
    widthPx: 794,
    pageHeightPx: 1123,
    widthMm: 210,
    heightMm: 297,
  },
  letter: {
    widthPx: 816,
    pageHeightPx: 1056,
    widthMm: 215.9,
    heightMm: 279.4,
  },
} as const;

const RENDER_PIXEL_RATIO = 2;
const HEADING_KEEP_WITH_NEXT_PX = 96;

export function getPdfVerticalMargins(density: DensityOption = 'standard'): {
  topMargin: number;
  bottomMargin: number;
} {
  switch (density) {
    case 'compact':
      return { topMargin: 32, bottomMargin: 32 };
    case 'comfortable':
      return { topMargin: 56, bottomMargin: 56 };
    case 'standard':
    default:
      return { topMargin: 44, bottomMargin: 44 };
  }
}

/**
 * Calculates extra top margins (in px) for breakable blocks and headings
 * so no entry straddles a page boundary and no heading is orphaned at the bottom.
 */
export function computePageBreakAdjustments(
  blocks: PageBlockMetrics[],
  pageHeight: number,
  topMargin = 44,
  bottomMargin = 44,
): number[] {
  const usablePageHeight = Math.max(1, pageHeight - topMargin - bottomMargin);
  let cumulativeShift = 0;

  return blocks.map((block) => {
    if (block.height <= 0 || block.height > usablePageHeight) {
      return 0;
    }

    const effectiveTop = block.top + cumulativeShift;
    const requiredHeight = block.isHeading
      ? Math.max(block.height, HEADING_KEEP_WITH_NEXT_PX)
      : block.height;
    const effectiveBottom = effectiveTop + requiredHeight;
    const pageIndex = Math.max(0, Math.floor(effectiveTop / pageHeight));
    const pageBottomLimit = (pageIndex + 1) * pageHeight - bottomMargin;

    if (effectiveBottom > pageBottomLimit) {
      const nextPageContentTop = (pageIndex + 1) * pageHeight + topMargin;
      const extraMargin = Math.max(0, Math.ceil(nextPageContentTop - effectiveTop));
      cumulativeShift += extraMargin;
      return extraMargin;
    }

    return 0;
  });
}

function collectBreakableElements(root: HTMLElement): Array<{
  element: HTMLElement;
  isHeading: boolean;
}> {
  const rawCandidates = Array.from(
    root.querySelectorAll<HTMLElement>(
      'section > h2, section > div > h2, [data-print-avoid-break], section > p, section > div > p, section li',
    ),
  );

  const selected: Array<{ element: HTMLElement; isHeading: boolean }> = [];
  const chosenSet = new Set<HTMLElement>();
  const headingTargets = new Set<HTMLElement>();

  for (const el of rawCandidates) {
    // Skip descendants already protected inside a chosen parent block
    let parent = el.parentElement;
    let hasChosenAncestor = false;
    while (parent && parent !== root) {
      if (chosenSet.has(parent)) {
        hasChosenAncestor = true;
        break;
      }
      parent = parent.parentElement;
    }
    if (hasChosenAncestor) continue;

    // For two-column rail sections (e.g. Swiss Grid), push the <section> itself when
    // its heading sits near a page break so the heading doesn't detach from column 2,
    // without blocking descendant entries from also receiving page-break protection.
    const tag = el.tagName.toLowerCase();
    const isHeading = tag === 'h2';
    let target = el;
    if (isHeading) {
      const sectionEl = el.closest('section');
      if (sectionEl && sectionEl.parentElement) {
        const display = window.getComputedStyle(sectionEl).display;
        if (display.includes('grid')) {
          target = sectionEl;
        }
      }
      if (!headingTargets.has(target)) {
        headingTargets.add(target);
        selected.push({ element: target, isHeading: true });
      }
      continue;
    }

    if (!chosenSet.has(target)) {
      chosenSet.add(target);
      selected.push({ element: target, isHeading: false });
    }
  }

  return selected;
}

function nextAnimationFrames(count = 2): Promise<void> {
  return new Promise((resolve) => {
    const step = (remaining: number) => {
      if (remaining <= 0) {
        resolve();
        return;
      }
      requestAnimationFrame(() => step(remaining - 1));
    };
    step(count);
  });
}

function sanitizePdfFileName(raw: string): string {
  const base = raw
    .trim()
    .replace(/[<>:"/\\|?*]+/g, '')
    .replace(/\s+/g, ' ');
  const fallback = base || 'resume';
  return fallback.toLowerCase().endsWith('.pdf') ? fallback : `${fallback}.pdf`;
}

export async function exportElementToPdf(
  sheetElement: HTMLElement,
  options: PdfExportOptions,
): Promise<void> {
  const spec = PDF_PAPER_SPECS[options.paperSize] ?? PDF_PAPER_SPECS.a4;
  const { topMargin, bottomMargin } = getPdfVerticalMargins(options.density);

  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const staging = document.createElement('div');
  staging.setAttribute('aria-hidden', 'true');
  staging.style.position = 'fixed';
  staging.style.left = '-99999px';
  staging.style.top = '0';
  staging.style.width = `${spec.widthPx}px`;
  staging.style.backgroundColor = '#FFFFFF';
  staging.style.zIndex = '-1';
  staging.style.pointerEvents = 'none';

  const clone = sheetElement.cloneNode(true) as HTMLElement;
  clone.style.transform = 'none';
  clone.style.transformOrigin = 'top left';
  clone.style.boxShadow = 'none';
  clone.style.margin = '0';
  clone.style.width = `${spec.widthPx}px`;
  clone.style.minHeight = `${spec.pageHeightPx}px`;
  clone.style.height = 'auto';
  clone.style.overflow = 'visible';

  staging.appendChild(clone);
  document.body.appendChild(staging);

  try {
    await nextAnimationFrames(2);

    const candidates = collectBreakableElements(clone);
    if (candidates.length > 0) {
      const rootTop = clone.getBoundingClientRect().top;
      const metrics: PageBlockMetrics[] = candidates.map(({ element, isHeading }) => {
        const rect = element.getBoundingClientRect();
        return {
          top: rect.top - rootTop,
          height: isHeading ? Math.min(rect.height, HEADING_KEEP_WITH_NEXT_PX) : rect.height,
          isHeading,
        };
      });

      const adjustments = computePageBreakAdjustments(
        metrics,
        spec.pageHeightPx,
        topMargin,
        bottomMargin,
      );

      adjustments.forEach((extra, idx) => {
        if (extra > 0) {
          const el = candidates[idx].element;
          const currentMarginTop = Number.parseFloat(
            window.getComputedStyle(el).marginTop || '0',
          );
          el.style.marginTop = `${Math.round(currentMarginTop + extra)}px`;
        }
      });

      await nextAnimationFrames(1);
    }

    const totalHeight = Math.max(spec.pageHeightPx, clone.scrollHeight);
    const pageCount = Math.max(1, Math.ceil(totalHeight / spec.pageHeightPx));
    const fullRenderHeight = pageCount * spec.pageHeightPx;

    // Extend clone height to exact page multiple so sidebar backgrounds reach the bottom
    clone.style.height = `${fullRenderHeight}px`;
    clone.style.minHeight = `${fullRenderHeight}px`;

    await nextAnimationFrames(1);

    const fullCanvas = await toCanvas(clone, {
      pixelRatio: RENDER_PIXEL_RATIO,
      backgroundColor: '#FFFFFF',
      width: spec.widthPx,
      height: fullRenderHeight,
      cacheBust: false,
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: options.paperSize,
      compress: true,
    });

    const sliceWidth = spec.widthPx * RENDER_PIXEL_RATIO;
    const sliceHeight = spec.pageHeightPx * RENDER_PIXEL_RATIO;

    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = sliceWidth;
    pageCanvas.height = sliceHeight;
    const ctx = pageCanvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize canvas context for PDF export.');
    }

    for (let page = 0; page < pageCount; page++) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, sliceWidth, sliceHeight);

      const sourceY = page * sliceHeight;
      const availableHeight = Math.min(sliceHeight, fullCanvas.height - sourceY);
      if (availableHeight > 0) {
        ctx.drawImage(
          fullCanvas,
          0,
          sourceY,
          sliceWidth,
          availableHeight,
          0,
          0,
          sliceWidth,
          availableHeight,
        );
      }

      if (page > 0) {
        pdf.addPage(options.paperSize, 'portrait');
      }

      const imgData = pageCanvas.toDataURL('image/png');
      pdf.addImage(
        imgData,
        'PNG',
        0,
        0,
        spec.widthMm,
        spec.heightMm,
        undefined,
        'FAST',
      );
    }

    pdf.save(sanitizePdfFileName(options.fileName));
  } finally {
    staging.remove();
  }
}
