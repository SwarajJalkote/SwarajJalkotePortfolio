import type { Hotspot } from '../content';

export type HotspotHandler = (hotspot: Hotspot) => void;

const area = (spot: Hotspot) => spot.w * spot.h;

/** Renders hotspots as percentage-positioned buttons. Smaller boxes are stacked above larger ones. */
export function mountHotspots(
  stage: HTMLElement,
  hotspots: Hotspot[],
  onActivate: HotspotHandler,
  debug = false,
): HTMLElement {
  const layer = document.createElement('div');
  layer.id = 'hotspots';
  if (debug) layer.classList.add('is-debug');

  const tooltip = document.createElement('div');
  tooltip.id = 'tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;

  const show = (btn: HTMLElement, spot: Hotspot) => {
    tooltip.textContent = spot.label;
    tooltip.style.left = `${spot.x + spot.w / 2}%`;
    tooltip.style.top = `${spot.y}%`;
    tooltip.hidden = false;
    btn.setAttribute('aria-describedby', 'tooltip');
  };
  const hide = (btn: HTMLElement) => {
    tooltip.hidden = true;
    btn.removeAttribute('aria-describedby');
  };

  for (const spot of [...hotspots].sort((a, b) => area(b) - area(a))) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.dataset.hotspot = spot.id;
    btn.setAttribute('aria-label', spot.label);
    if (debug) btn.dataset.debugId = spot.id;
    if (spot.action.type === 'audio-toggle') btn.setAttribute('data-audio-toggle', '');
    Object.assign(btn.style, {
      left: `${spot.x}%`,
      top: `${spot.y}%`,
      width: `${spot.w}%`,
      height: `${spot.h}%`,
    });
    btn.addEventListener('mouseenter', () => show(btn, spot));
    btn.addEventListener('mouseleave', () => hide(btn));
    btn.addEventListener('focus', () => show(btn, spot));
    btn.addEventListener('blur', () => hide(btn));
    btn.addEventListener('click', () => onActivate(spot));
    layer.append(btn);
  }

  layer.append(tooltip);
  stage.append(layer);
  return layer;
}
