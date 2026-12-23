import type { Content } from '../content/types.ts';
import { formatMonth } from './dates.ts';
import { safeHref } from './url.ts';
import { escapeHtml } from '../content/semantic.ts';

/** Fills the {{TOKENS}} used by the standalone pages (plain.html, 404.html) at build time. */
export function fillTokens(html: string, content: Content, buildDate: string): string {
  const values: Record<string, string> = {
    BACK: escapeHtml(content.ui.plainBack),
    PRIVACY: escapeHtml(content.ui.privacy),
    UPDATED: `${escapeHtml(content.ui.updated)} ${escapeHtml(formatMonth(buildDate))}`,
    MUSIC_CREDIT: `<a href="${escapeHtml(safeHref(content.ui.credits.musicUrl))}" rel="noopener noreferrer">${escapeHtml(content.ui.credits.music)}</a>`,
    NOT_FOUND_TITLE: escapeHtml(content.ui.labels.notFound.title),
    NOT_FOUND_BODY: escapeHtml(content.ui.labels.notFound.body),
    NAME: escapeHtml(content.profile.name),
    SITE_URL: escapeHtml(content.site.url),
  };
  return html.replace(/\{\{(\w+)\}\}/g, (match, key: string) => values[key] ?? match);
}
