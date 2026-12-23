import type { Content } from '../../content';
import { copyText } from '../../lib/clipboard';
import { card, h, link, linkWith, section } from '../dom';

export const resumeUrl = (file: string) => `${import.meta.env.BASE_URL}${file}`;

const STATUS_MS = 2500;

/** The address in plain sight, a mailto button for visitors with a mail app, and a copy button for everyone else. */
function emailActions(
  address: string,
  mailto: string,
  labels: Content['ui']['labels'],
): HTMLElement {
  const text = h('strong', { class: 'email-address' }, address);
  const status = h('span', { class: 'copy-status', role: 'status' });
  const copy = h('button', { type: 'button', class: 'btn' }, labels.copyEmail);
  let timer: ReturnType<typeof setTimeout> | undefined;
  copy.addEventListener('click', async () => {
    const ok = await copyText(address);
    if (!ok) getSelection()?.selectAllChildren(text);
    status.textContent = ok ? labels.copied : labels.copyFailed;
    clearTimeout(timer);
    timer = setTimeout(() => (status.textContent = ''), STATUS_MS);
  });
  return h(
    'div',
    { class: 'email' },
    text,
    h('p', { class: 'actions' }, link(labels.sendEmail, mailto, { class: 'btn' }), copy, status),
  );
}

export function renderLinks({ links, ui }: Content): HTMLElement {
  const email = links.items.find((l) => l.id === 'email');
  const shown = (url: string) => url.replace(/^(https?:\/\/(www\.)?|mailto:)/, '');
  return h(
    'div',
    { class: 'tab tab--links' },
    section(
      undefined,
      ui.labels.findMeOnline,
      h(
        'div',
        { class: 'grid' },
        ...links.items
          .filter((l) => l.id !== 'email')
          .map((l) =>
            linkWith(
              l.url,
              { class: 'card card--link' },
              h('span', { class: 'card__title' }, l.label),
              h('span', { class: 'muted' }, shown(l.url)),
            ),
          ),
      ),
    ),
    section(
      undefined,
      ui.labels.resume,
      card(
        link(links.resume.label, resumeUrl(links.resume.file), {
          class: 'btn',
          download: '',
          'data-testid': 'resume-link',
        }),
      ),
    ),
    section(
      'contact',
      ui.labels.contact,
      card(
        h('p', {}, ui.labels.contactNote),
        email ? emailActions(shown(email.url), email.url, ui.labels) : null,
      ),
    ),
  );
}
