const ALLOWED = new Set(['https:', 'http:', 'mailto:']);

/**
 * Returns the link unchanged when it is a plain web, mail or relative link, and "#" otherwise. The URL parser strips
 * the tabs, newlines and odd casing that are used to disguise "javascript:" links, so those are caught too.
 * Protocol-relative links ("//host") are refused as well, because they leave the site without saying so.
 */
export function safeHref(href: string): string {
  if (/^\s*\/\//.test(href)) return '#';
  try {
    const url = new URL(href, 'https://site.invalid/');
    return ALLOWED.has(url.protocol) ? href : '#';
  } catch {
    return '#';
  }
}
