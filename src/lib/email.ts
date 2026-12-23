import { content } from '../content';
import { link } from '../ui/dom';

/** The email address is added by JS rather than written into the static HTML. */
export function appendEmailLink(): void {
  const email = content.links.items.find((l) => l.id === 'email');
  const row = document.querySelector('#sr-links');
  if (!email || !row) return;
  row.append(' | ', link(content.ui.labels.email, email.url));
}
