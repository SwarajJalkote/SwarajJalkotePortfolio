import type { Content } from '../content';
import { prefersReducedMotion } from '../lib/mode';
import { h } from './dom';
import type { Route } from './router';
import { renderTab } from './tabs';

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

const CLOSE_MS = 180;

export interface PanelHandle {
  show(route: Route): void;
  hide(): void;
}

export function mountPanel(
  stage: HTMLElement,
  content: Content,
  navEl: HTMLElement,
  navHeightPercent: number,
  onClose: () => void,
  isList: () => boolean,
): PanelHandle {
  let layer: HTMLElement | null = null;
  let modal = true;
  let opener: HTMLElement | null = null;
  let body: HTMLElement;
  let title: HTMLElement;
  const hotspots = () => stage.querySelector<HTMLElement>('#hotspots');
  const semanticMain = () => document.querySelector<HTMLElement>('main');

  // Same order as the DOM: the nav comes before the panel layer.
  const focusables = () => [
    ...navEl.querySelectorAll<HTMLElement>(FOCUSABLE),
    ...(layer?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []),
  ];

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Tab') {
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !items.includes(active as HTMLElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !items.includes(active as HTMLElement))) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const build = () => {
    title = h('h1', { class: 'panel__title', id: 'panel-title' });
    const close = h(
      'button',
      { type: 'button', class: 'panel__close', 'aria-label': content.ui.labels.close },
      '×',
    );
    close.addEventListener('click', onClose);
    body = h('div', { class: 'panel__body', tabindex: '0' });
    const dim = h('div', { class: 'panel-dim' });
    dim.addEventListener('click', onClose);
    const panel = h(
      'section',
      {
        class: 'panel',
        role: modal ? 'dialog' : 'region',
        'aria-modal': modal ? 'true' : undefined,
        'aria-labelledby': 'panel-title',
        tabindex: '-1',
      },
      h('header', { class: 'panel__header' }, title, close),
      body,
    );
    // In list mode the visible content is the page, so it carries the main landmark.
    layer = h('div', { id: 'panel-layer', role: modal ? undefined : 'main' }, dim, panel);
    layer.style.setProperty('--nav-h', `${navHeightPercent}%`);
    stage.append(layer);
    return panel;
  };

  return {
    show(route) {
      let panel: HTMLElement | undefined;
      const wasOpen = layer !== null;
      if (!layer) {
        // A panel still sliding away is dropped at once so two layers never coexist.
        stage.querySelectorAll('#panel-layer.is-closing').forEach((old) => old.remove());
        modal = !isList();
        opener = document.activeElement as HTMLElement | null;
        panel = build();
        semanticMain()?.setAttribute('inert', '');
        if (modal) {
          hotspots()?.setAttribute('inert', '');
          document.addEventListener('keydown', onKey);
        }
      }
      const tab = content.ui.tabs.find((t) => t.id === route.tab)!;
      title.textContent = tab.label;
      body.replaceChildren(renderTab(route.tab, content));
      body.scrollTo({ top: 0, behavior: 'instant' });
      if (route.section) {
        body.querySelector<HTMLElement>(`#${CSS.escape(route.section)}`)?.scrollIntoView({
          block: 'start',
          behavior: wasOpen ? 'auto' : 'instant',
        });
      }
      if (modal) panel?.focus();
    },
    hide() {
      if (!layer) return;
      const closing = layer;
      layer = null;
      if (prefersReducedMotion() || !modal) {
        closing.remove();
      } else {
        closing.classList.add('is-closing');
        closing.setAttribute('inert', '');
        setTimeout(() => closing.remove(), CLOSE_MS);
      }
      document.removeEventListener('keydown', onKey);
      hotspots()?.removeAttribute('inert');
      semanticMain()?.removeAttribute('inert');
      if (modal && opener && document.contains(opener)) opener.focus();
      opener = null;
    },
  };
}
