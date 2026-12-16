import { describe, expect, it } from 'vitest';
import {
  computePageBreakAdjustments,
  getPdfVerticalMargins,
} from '../core/export/pdfExporter';

describe('PDF Pagination Page-Break Calculations', () => {
  it('returns density-scaled vertical margins', () => {
    const compact = getPdfVerticalMargins('compact');
    const standard = getPdfVerticalMargins('standard');
    const comfortable = getPdfVerticalMargins('comfortable');

    expect(compact.topMargin).toBeLessThan(standard.topMargin);
    expect(standard.topMargin).toBeLessThan(comfortable.topMargin);
    expect(comfortable).toEqual({ topMargin: 56, bottomMargin: 56 });
  });

  it('returns zero adjustments when all blocks fit on page 1', () => {
    const blocks = [
      { top: 100, height: 180 },
      { top: 300, height: 220 },
      { top: 540, height: 200 },
    ];
    expect(computePageBreakAdjustments(blocks, 1123, 44, 44)).toEqual([0, 0, 0]);
  });

  it('pushes a block crossing the comfortable page 1 bottom margin cleanly onto page 2', () => {
    const pageHeight = 1123;
    const { topMargin, bottomMargin } = getPdfVerticalMargins('comfortable');
    const blocks = [
      { top: 100, height: 300 },
      { top: 960, height: 150 }, // ends at 1110 > 1067 (1123 - 56)
      { top: 1130, height: 150 },
    ];

    const adjustments = computePageBreakAdjustments(
      blocks,
      pageHeight,
      topMargin,
      bottomMargin,
    );

    expect(adjustments[0]).toBe(0);
    // Should push block 1 from 960 to 1123 + 56 = 1179 => extra margin = 219
    expect(adjustments[1]).toBe(219);
    expect(adjustments[2]).toBe(0);
  });

  it('prevents orphaned section headings near the bottom of a page', () => {
    const blocks = [
      { top: 100, height: 200 },
      { top: 1030, height: 20, isHeading: true },
    ];
    const adjustments = computePageBreakAdjustments(blocks, 1123, 56, 56);
    expect(adjustments[1]).toBeGreaterThan(0);
  });

  it('does not infinitely push a block taller than a single usable page', () => {
    const blocks = [{ top: 200, height: 1200 }];
    expect(computePageBreakAdjustments(blocks, 1123, 56, 56)).toEqual([0]);
  });

  it('pushes a grid section heading anchor to page 2 without double-pushing its first child', () => {
    const blocks = [
      { top: 100, height: 400 },
      { top: 1010, height: 96, isHeading: true }, // ends at 1106 > 1079 (1123 - 44) -> pushes by 157 to 1167
      { top: 1010, height: 80 }, // child starts at 1010 + 157 = 1167, ends at 1247 (fits on page 2)
    ];
    const adjustments = computePageBreakAdjustments(blocks, 1123, 44, 44);
    expect(adjustments[0]).toBe(0);
    expect(adjustments[1]).toBe(157);
    expect(adjustments[2]).toBe(0);
  });
});
