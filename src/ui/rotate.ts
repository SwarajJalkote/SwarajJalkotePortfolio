import type { Content } from '../content';
import { ROTATE_QUERY } from '../lib/mode';
import { sessionStore, type SimpleStorage } from '../lib/storage';
import { h, svg } from './dom';

export const ROTATE_DISMISSED_KEY = 'cafe:rotate-dismissed';

const PHONE = `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="2" width="10" height="20" fill="#472817"/><rect x="8" y="4" width="8" height="14" fill="#f9e5c9"/><rect x="10" y="19" width="4" height="1" fill="#f9e5c9"/><rect x="9" y="6" width="6" height="2" fill="#37585f"/><rect x="9" y="10" width="4" height="1" fill="#dcbd99"/><rect x="9" y="12" width="5" height="1" fill="#dcbd99"/></svg>`;

/**
 * On a touch screen held upright, shows a small card asking for landscape over a softly blurred page. The page behind
 * stays usable once dismissed ("Continue anyway", Esc), and the pop-up goes away by itself when the phone is turned.
 * Turning back to upright asks again, so a dismissal only lasts as long as the phone is held that way.
 */
export function mountRotatePrompt(
  copy: Content['ui']['rotate'],
  blocked: () => HTMLElement[],
  storage: SimpleStorage = sessionStore(),
): void {
  const icon = svg('div', { class: 'rotate__icon', 'aria-hidden': 'true' }, PHONE);
  const button = h('button', { type: 'button', class: 'btn rotate__dismiss' }, copy.dismiss);
  const overlay = h(
    'div',
    {
      id: 'rotate',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'rotate-title',
      hidden: true,
    },
    h(
      'div',
      { class: 'rotate__card' },
      icon,
      h('h2', { id: 'rotate-title', class: 'rotate__title' }, copy.title),
      h('p', { class: 'rotate__body' }, copy.body),
      button,
    ),
  );
  document.body.append(overlay);

  const mq = window.matchMedia(ROTATE_QUERY);
  let opener: HTMLElement | null = null;

  const sync = () => {
    if (!mq.matches) storage.removeItem(ROTATE_DISMISSED_KEY);
    const show = mq.matches && !storage.getItem(ROTATE_DISMISSED_KEY);
    if (show === !overlay.hidden) return;
    overlay.hidden = !show;
    for (const el of blocked()) el.toggleAttribute('inert', show);
    if (show) {
      opener = document.activeElement as HTMLElement | null;
      button.focus();
    } else if (opener && document.contains(opener)) {
      opener.focus();
    }
  };

  const dismiss = () => {
    storage.setItem(ROTATE_DISMISSED_KEY, '1');
    sync();
  };
  button.addEventListener('click', dismiss);
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') dismiss();
  });
  mq.addEventListener('change', sync);
  sync();
}
