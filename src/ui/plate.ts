import type { Content } from '../content';
import { h } from './dom';

/** Name plate on the home screen: who this is, how to get in touch, and the plain-page escape hatch. */
export function mountPlate(
  layer: HTMLElement,
  { profile, ui }: Content,
  onContact: () => void,
): HTMLElement {
  const cta = h('button', { type: 'button', class: 'btn' }, ui.plate.cta);
  cta.addEventListener('click', onContact);
  const plate = h(
    'aside',
    { id: 'plate', 'aria-label': 'Introduction' },
    h(
      'div',
      { class: 'plate__text' },
      h('p', { class: 'plate__name' }, profile.name),
      h('p', { class: 'plate__headline' }, profile.headline),
    ),
    h(
      'div',
      { class: 'plate__actions' },
      cta,
      h('a', { class: 'plate__plain', href: `${import.meta.env.BASE_URL}plain.html` }, ui.plate.plain),
    ),
  );
  layer.append(plate);
  return plate;
}
