import { h } from './dom';

export const HINT_KEY = 'cafe:visited';
const HINT_DELAY_MS = 800;
const PULSE_MS = 1800;
const HINT_MS = 4000;

/** First visit only: pulse every hotspot once and show a one-line hint. */
export function showFirstVisitHint(
  stage: HTMLElement,
  hotspots: HTMLElement,
  text: string,
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  reducedMotion: boolean,
): void {
  if (storage.getItem(HINT_KEY)) return;
  storage.setItem(HINT_KEY, '1');

  setTimeout(() => {
    const hint = h('div', { id: 'hint', role: 'status' }, text);
    stage.append(hint);
    if (!reducedMotion) {
      hotspots.classList.add('is-pulsing');
      setTimeout(() => hotspots.classList.remove('is-pulsing'), PULSE_MS);
    }
    setTimeout(() => hint.remove(), HINT_MS);
  }, HINT_DELAY_MS);
}
