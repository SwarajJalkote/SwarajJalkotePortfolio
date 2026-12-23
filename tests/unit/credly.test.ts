import { describe, it, expect } from 'vitest';
import { imageUrlFromPage, findBadge, isTrustedImageUrl, isPng } from '../../scripts/credly.ts';

const json = {
  data: [
    { id: 'aaa', image_url: 'https://images.credly.com/images/1111/blob' },
    { id: 'bbb', image_url: 'https://images.credly.com/images/2222/blob' },
  ],
};

describe('credly helpers', () => {
  it('finds a badge by id in the public JSON', () => {
    expect(findBadge(json, 'bbb')?.id).toBe('bbb');
    expect(findBadge(json, 'zzz')).toBeUndefined();
  });

  it('derives the full-size image from a badge page og:image', () => {
    const html = `<meta property="og:image" content="https://images.credly.com/images/00634f82-b07f-4bbd-a6bb-53de397fc3a6/linkedin_thumb_image.png">`;
    expect(imageUrlFromPage(html)).toBe(
      'https://images.credly.com/images/00634f82-b07f-4bbd-a6bb-53de397fc3a6/image.png',
    );
  });

  it('returns null when the page has no usable og:image', () => {
    expect(imageUrlFromPage('<html></html>')).toBeNull();
  });
});

describe('download safety', () => {
  it('only trusts https images on images.credly.com', () => {
    expect(isTrustedImageUrl('https://images.credly.com/images/1111/blob')).toBe(true);
    for (const bad of [
      'http://images.credly.com/images/1/blob',
      'https://images.credly.com.evil.example/x',
      'https://evil.example/images.credly.com/x',
      'https://user@evil.example/x',
      'https://169.254.169.254/latest/meta-data',
      'file:///etc/passwd',
      'not a url',
    ]) {
      expect(isTrustedImageUrl(bad), bad).toBe(false);
    }
  });

  it('recognises PNG files by their signature and rejects anything else', () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(isPng(png)).toBe(true);
    expect(isPng(Buffer.from('<html><script>alert(1)</script></html>'))).toBe(false);
    expect(isPng(Buffer.alloc(0))).toBe(false);
  });
});
