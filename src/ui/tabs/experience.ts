import type { Company, Content } from '../../content';
import { formatRange } from '../../lib/dates';
import { NARROW_QUERY } from '../../lib/mode';
import { chips, h } from '../dom';
import { clamp, indexFromRatio, moveIndex, positionPercent } from './timeline-math';

const DRAG_THRESHOLD = 4;
const WHEEL_COOLDOWN_MS = 250;

function companyCard(c: Company, labels: Content['ui']['labels']): HTMLElement {
  return h(
    'article',
    { class: 'card exp-card' },
    h('h3', { class: 'card__title' }, c.company),
    h(
      'p',
      { class: 'exp-card__role' },
      `${c.role} · ${formatRange(c.start, c.end, labels.present)}`,
    ),
    h('p', { class: 'muted' }, `${c.location} · ${c.domain}`),
    c.highlights.length
      ? h('ul', { class: 'highlights' }, ...c.highlights.map((t) => h('li', {}, t)))
      : null,
    c.stages?.length
      ? h(
          'ol',
          { class: 'stages', 'aria-label': labels.engagements },
          ...c.stages.map((s) =>
            h(
              'li',
              {},
              h('h4', { class: 'stages__name' }, s.name),
              h('p', { class: 'muted' }, formatRange(s.start, s.end, labels.present)),
              h('p', {}, s.summary),
              s.highlights?.length
                ? h('ul', { class: 'highlights' }, ...s.highlights.map((t) => h('li', {}, t)))
                : null,
            ),
          ),
        )
      : null,
    chips(c.skills),
  );
}

export function renderExperience({ experience, ui }: Content): HTMLElement {
  const companies = experience.companies;
  const count = companies.length;
  let index = count - 1;

  const nodes = companies.map((c, i) => {
    const node = h(
      'button',
      {
        type: 'button',
        class: 'node',
        role: 'tab',
        'data-company': c.id,
        id: `node-${c.id}`,
        'aria-controls': 'exp-card',
      },
      h('span', { class: 'node__dot', 'aria-hidden': 'true' }),
      h('span', { class: 'node__label' }, c.shortName ?? c.company),
      h('span', { class: 'node__year muted' }, c.start.slice(0, 4)),
    );
    node.style.setProperty('--pos', `${positionPercent(i, count)}%`);
    return node;
  });

  const marker = h('span', { class: 'timeline__marker', 'aria-hidden': 'true' });
  const track = h(
    'div',
    { class: 'timeline__track' },
    h('div', { class: 'timeline__bar' }),
    marker,
    ...nodes,
  );
  const rail = h(
    'div',
    { class: 'timeline__rail', role: 'tablist', 'aria-label': ui.labels.employers },
    track,
  );
  const panel = h('div', {
    class: 'timeline__card',
    id: 'exp-card',
    role: 'tabpanel',
    'aria-live': 'polite',
  });
  const prev = h(
    'button',
    { type: 'button', class: 'btn', 'aria-label': ui.labels.previousRole },
    '◀',
  );
  const next = h('button', { type: 'button', class: 'btn', 'aria-label': ui.labels.nextRole }, '▶');

  const select = (i: number, focus = false) => {
    index = clamp(i, count);
    nodes.forEach((n, k) => {
      const active = k === index;
      n.setAttribute('aria-selected', String(active));
      n.tabIndex = active ? 0 : -1;
    });
    marker.style.setProperty('--pos', `${positionPercent(index, count)}%`);
    panel.setAttribute('aria-labelledby', nodes[index].id);
    panel.replaceChildren(companyCard(companies[index], ui.labels));
    prev.disabled = index === 0;
    next.disabled = index === count - 1;
    if (focus) nodes[index].focus();
  };

  nodes.forEach((n, i) =>
    n.addEventListener('click', () => {
      if (!suppressClick) select(i);
    }),
  );
  prev.addEventListener('click', () => select(index - 1));
  next.addEventListener('click', () => select(index + 1));

  rail.addEventListener('keydown', (e) => {
    const keys: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      Home: 0,
      End: count - 1,
    };
    if (e.key in keys) {
      e.preventDefault();
      select(keys[e.key], true);
    }
  });

  let lastWheel = -Infinity;
  rail.addEventListener(
    'wheel',
    (e) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta || window.matchMedia(NARROW_QUERY).matches) return; // vertical rail: the page keeps scrolling
      const next = moveIndex(index, Math.sign(delta), count);
      if (next === index) return; // already at the end: let the page scroll
      e.preventDefault();
      if (e.timeStamp - lastWheel < WHEEL_COOLDOWN_MS) return;
      lastWheel = e.timeStamp;
      select(next);
    },
    { passive: false },
  );

  let dragStart: { x: number; y: number; id: number } | null = null;
  let dragging = false;
  let suppressClick = false;
  rail.addEventListener('pointerdown', (e) => {
    if (e.button === 0) dragStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  rail.addEventListener('pointermove', (e) => {
    if (!dragStart) return;
    const vertical = window.matchMedia(NARROW_QUERY).matches;
    const moved = vertical ? e.clientY - dragStart.y : e.clientX - dragStart.x;
    if (!dragging && Math.abs(moved) > DRAG_THRESHOLD) {
      dragging = true;
      rail.setPointerCapture(dragStart.id);
      rail.classList.add('is-dragging');
    }
    if (dragging) {
      const box = track.getBoundingClientRect();
      const ratio = vertical
        ? (e.clientY - box.top) / box.height
        : (e.clientX - box.left) / box.width;
      select(indexFromRatio(ratio, count));
    }
  });
  const endDrag = () => {
    if (dragging) {
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 0);
    }
    dragStart = null;
    dragging = false;
    rail.classList.remove('is-dragging');
  };
  rail.addEventListener('pointerup', endDrag);
  rail.addEventListener('pointercancel', endDrag);

  select(index);
  return h(
    'div',
    { class: 'tab tab--experience' },
    h('div', { class: 'timeline' }, h('div', { class: 'timeline__controls' }, prev, next), rail),
    panel,
  );
}
