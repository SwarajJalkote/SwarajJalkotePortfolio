import { describe, it, expect, vi } from 'vitest';
import { copyText } from '../../src/lib/clipboard';

describe('copyText', () => {
  it('writes to the clipboard and reports success', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    expect(await copyText('a@b.co', { writeText })).toBe(true);
    expect(writeText).toHaveBeenCalledWith('a@b.co');
  });

  it('reports failure when the browser refuses', async () => {
    const writeText = vi.fn().mockRejectedValue(new DOMException('denied', 'NotAllowedError'));
    expect(await copyText('a@b.co', { writeText })).toBe(false);
  });

  it('reports failure when there is no clipboard (insecure page, old browser)', async () => {
    expect(await copyText('a@b.co', undefined)).toBe(false);
  });
});
