import type { Hotspot } from '../content';
import { h, svg } from './dom';

const HEARTS = 5;
export const FEED_DURATION_MS = 1600;

const HEART = `<svg viewBox="0 0 7 6" shape-rendering="crispEdges" aria-hidden="true"><path fill="#aa3c29" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/><path fill="#fcedd8" d="M1 1h1v1H1z"/></svg>`;

/** Hearts rise from the cats and a short pixel meow bubble appears. No audio. */
export function feedCats(stage: HTMLElement, area: Hotspot, messages: string[]): void {
  const layer = h('div', { class: 'feed' });
  layer.style.cssText = `left:${area.x}%;top:${area.y}%;width:${area.w}%;height:${area.h}%`;

  for (let i = 0; i < HEARTS; i++) {
    const heart = svg('span', { class: 'heart', 'aria-hidden': 'true' }, HEART);
    heart.style.left = `${10 + Math.random() * 75}%`;
    heart.style.animationDelay = `${i * 90}ms`;
    layer.append(heart);
  }

  const text = messages[Math.floor(Math.random() * messages.length)];
  layer.append(h('span', { class: 'meow', role: 'status' }, text));

  stage.append(layer);
  setTimeout(() => layer.remove(), FEED_DURATION_MS);
}
