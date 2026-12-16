import { describe, expect, it } from 'vitest';
import { computePageBreakAdjustments } from '../core/export/pdfExporter';

describe('PDF Pagination Page-Break Calculations', () => {
  it('returns zero adjustments when all blocks fit on page 1', () => {
    const blocks = [
      { top: 100, height: 180 },
      { top: 300, height: 220 },
      { top: 540, height: 200 },
    ];
    expect(computePageBreakAdjustments(blocks, 1123, 28, 28)).toEqual([0, 0, 0]);
  });

  it('pushes a block crossing the page 1 bottom margin cleanly onto page 2', () => {
    const pageHeight = 1123;
    const topMargin = 28;
    const bottomMargin = 28;
    const blocks = [
      { top: 100, height: 300 },
      { top: 960, height: 200 }, // ends at 1160 > 1095 (pageHeight - 28)
      { top: 1180, height: 150 }, // naturally on page 2 after shift
    ];

    const adjustments = computePageBreakAdjustments(
      blocks,
      pageHeight,
      topMargin,
      bottomMargin,
    );

    expect(adjustments[0]).toBe(0);
    // Should push block 1 from 960 to 1123 + 28 = 1151 => extra margin = 191
    expect(adjustments[1]).toBe(191);
    // Block 2 shifted to 1180 + 191 = 1371, ends at 1521 (well within page 2)
    expect(adjustments[2]).toBe(0);
  });

  it('does not infinitely push a block taller than a single usable page', () => {
    const blocks = [{ top: 200, height: 1200 }];
    expect(computePageBreakAdjustments(blocks, 1123, 28, 28)).toEqual([0]);
  });
});
