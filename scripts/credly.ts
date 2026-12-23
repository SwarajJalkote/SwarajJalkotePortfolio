export interface CredlyBadge {
  id: string;
  image_url?: string;
  issued_at_date?: string;
  expires_at_date?: string | null;
}

export interface CredlyList {
  data: CredlyBadge[];
}

export const findBadge = (json: CredlyList, id: string) => json.data.find((b) => b.id === id);

/** Badge pages only expose a social thumbnail; the same image id also serves the full badge at /image.png. */
export function imageUrlFromPage(html: string): string | null {
  const match = html.match(
    /og:image"\s+content="https:\/\/images\.credly\.com\/images\/([0-9a-f-]+)\//i,
  );
  return match ? `https://images.credly.com/images/${match[1]}/image.png` : null;
}

/** Badge images are only ever fetched from Credly's image host, over https, with no credentials in the URL. */
export function isTrustedImageUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return (
      u.protocol === 'https:' && u.hostname === 'images.credly.com' && !u.username && !u.password
    );
  } catch {
    return false;
  }
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
export const isPng = (bytes: Uint8Array): boolean =>
  bytes.length >= PNG_SIGNATURE.length && PNG_SIGNATURE.every((b, i) => bytes[i] === b);

export const MAX_BADGE_BYTES = 2_000_000;
