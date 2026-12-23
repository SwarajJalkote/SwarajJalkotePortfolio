import { safeHref } from '../lib/url';

export type Child = Node | string | null | undefined | false;
type Attrs = Record<string, string | boolean | undefined>;

/** Tiny hyperscript helper. Strings become text nodes, so content is never parsed as HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (k === 'class') el.className = String(v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    el.append(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return el;
}

/** Anchor that opens http(s) links in a new tab, safely. */
export function linkWith(rawHref: string, attrs: Attrs, ...children: Child[]): HTMLAnchorElement {
  const href = safeHref(rawHref);
  const external = /^https?:/i.test(href);
  return h(
    'a',
    {
      href,
      ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
      ...attrs,
    },
    ...children,
  );
}

export const link = (label: string, href: string, attrs: Attrs = {}) =>
  linkWith(href, attrs, label);

export const chips = (items: string[]) =>
  h('ul', { class: 'chips' }, ...items.map((i) => h('li', { class: 'chip' }, i)));

/** Element holding trusted, static SVG markup from this codebase (never content). */
export function svg(tag: 'div' | 'span', attrs: Attrs, markup: string): HTMLElement {
  const el = h(tag, attrs);
  el.innerHTML = markup;
  return el;
}

export const card = (...children: Child[]) => h('div', { class: 'card' }, ...children);

export const section = (id: string | undefined, title: string, ...children: Child[]) =>
  h('section', { class: 'section', id }, h('h2', { class: 'section__title' }, title), ...children);
