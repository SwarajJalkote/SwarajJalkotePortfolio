import { h } from './dom';
import { moveIndex } from './tabs/timeline-math';

const SWIPE_PX = 50;

export interface CarouselLabels {
  name: string;
  previous: string;
  next: string;
  /** Contains {{n}} and {{total}}. */
  position: string;
}

/** One slide at a time with previous/next buttons, arrow keys and swipe. Slides that are off screen cannot be focused. */
export function carousel(slides: HTMLElement[], labels: CarouselLabels): HTMLElement {
  const count = slides.length;
  let index = 0;

  const track = h('div', { class: 'carousel__track' });
  const prev = h('button', { type: 'button', class: 'btn', 'aria-label': labels.previous }, '◀');
  const next = h('button', { type: 'button', class: 'btn', 'aria-label': labels.next }, '▶');
  const position = h('span', { class: 'carousel__position muted', 'aria-live': 'polite' });

  const wrapped = slides.map((slide, i) => {
    const el = h('div', { class: 'carousel__slide' }, slide);
    el.setAttribute('role', 'group');
    el.setAttribute('aria-roledescription', 'slide');
    el.setAttribute('aria-label', fill(labels.position, i + 1, count));
    return el;
  });
  track.append(...wrapped);

  const show = (i: number) => {
    index = moveIndex(i, 0, count);
    track.style.transform = `translateX(${-index * 100}%)`;
    wrapped.forEach((el, k) => el.toggleAttribute('inert', k !== index));
    prev.disabled = index === 0;
    next.disabled = index === count - 1;
    position.textContent = fill(labels.position, index + 1, count);
  };
  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));

  const viewport = h('div', { class: 'carousel__viewport' }, track);
  let swipeStart: number | null = null;
  viewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') swipeStart = e.clientX;
  });
  viewport.addEventListener('pointerup', (e) => {
    if (swipeStart !== null && Math.abs(e.clientX - swipeStart) > SWIPE_PX) {
      show(index + (e.clientX < swipeStart ? 1 : -1));
    }
    swipeStart = null;
  });
  viewport.addEventListener('pointercancel', () => (swipeStart = null));

  const root = h(
    'div',
    {
      class: 'carousel',
      role: 'group',
      'aria-roledescription': 'carousel',
      'aria-label': labels.name,
    },
    viewport,
    count > 1 ? h('div', { class: 'carousel__controls' }, prev, position, next) : null,
  );
  root.addEventListener('keydown', (e) => {
    if (count < 2 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    show(index + (e.key === 'ArrowRight' ? 1 : -1));
  });

  show(0);
  return root;
}

const fill = (template: string, n: number, total: number) =>
  template.replace('{{n}}', String(n)).replace('{{total}}', String(total));
