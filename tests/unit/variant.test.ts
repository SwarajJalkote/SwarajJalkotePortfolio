import { describe, it, expect } from 'vitest';
import { pickVariant } from '../../src/stage/variant';

describe('pickVariant', () => {
  it('uses 1080p video only below 1080p of device pixels', () => {
    expect(pickVariant({ stageCssWidth: 1280, dpr: 1 })).toBe('hd');
    expect(pickVariant({ stageCssWidth: 1366, dpr: 1 })).toBe('hd');
    expect(pickVariant({ stageCssWidth: 1024, dpr: 1.5 })).toBe('hd');
  });

  it('uses 4K at 1080p and above', () => {
    expect(pickVariant({ stageCssWidth: 1920, dpr: 1 })).toBe('uhd');
    expect(pickVariant({ stageCssWidth: 1280, dpr: 1.5 })).toBe('uhd');
    expect(pickVariant({ stageCssWidth: 2560, dpr: 1 })).toBe('uhd');
    expect(pickVariant({ stageCssWidth: 3840, dpr: 1 })).toBe('uhd');
  });

  it('falls back to 1080p when the user wants to save data or the connection is slow', () => {
    expect(pickVariant({ stageCssWidth: 3840, dpr: 1, saveData: true })).toBe('hd');
    expect(pickVariant({ stageCssWidth: 3840, dpr: 1, effectiveType: '3g' })).toBe('hd');
    expect(pickVariant({ stageCssWidth: 3840, dpr: 1, effectiveType: '4g' })).toBe('uhd');
  });
});
