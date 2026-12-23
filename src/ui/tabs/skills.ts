import type { Content } from '../../content';
import { card, chips, h } from '../dom';

export function renderSkills({ skills, ui }: Content): HTMLElement {
  return h(
    'div',
    { class: 'tab tab--skills' },
    h(
      'div',
      { class: 'chalkboard' },
      h('p', { class: 'chalkboard__title' }, ui.labels.chalkboardTitle),
      h('ul', {}, ...skills.chalkboard.map((s) => h('li', {}, s))),
    ),
    ...skills.groups.map((g) => card(h('h3', { class: 'card__title' }, g.name), chips(g.items))),
  );
}
