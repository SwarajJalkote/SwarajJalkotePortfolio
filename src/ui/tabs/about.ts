import type { Content } from '../../content';
import { prefersReducedMotion } from '../../lib/mode';
import { countUp } from '../count';
import { card, h, section } from '../dom';

function statCard(s: Content['about']['impact'][number]): HTMLElement {
  const final = `${s.prefix}${s.value}${s.suffix}`;
  const value = h('span', { class: 'stat__value', 'aria-hidden': 'true' }, final);
  countUp(s.value, (n) => (value.textContent = `${s.prefix}${n}${s.suffix}`), {
    instant: prefersReducedMotion(),
  });
  return h(
    'div',
    { class: 'card stat' },
    value,
    h('span', { class: 'sr-only' }, final),
    h('span', { class: 'stat__label' }, s.label),
  );
}

export function renderAbout({ about, profile, ui }: Content): HTMLElement {
  // Languages and education are shown as quick facts here; the CV and plain page list them in full.
  const facts = [
    ...about.quickFacts,
    { label: ui.labels.languages, value: about.languages.join(', ') },
    { label: ui.labels.education, value: about.education[0].degree },
  ];
  return h(
    'div',
    { class: 'tab tab--about' },
    card(
      h('p', { class: 'lead' }, `${profile.fullName} · ${profile.title}, ${profile.company}`),
      ...about.paragraphs.map((p) => h('p', {}, p)),
    ),
    section(
      'impact',
      ui.labels.impact,
      h('div', { class: 'stats' }, ...about.impact.map(statCard)),
    ),
    section(
      'quick-facts',
      ui.labels.quickFacts,
      h(
        'dl',
        { class: 'facts' },
        ...facts.map((f) =>
          h('div', { class: 'card fact' }, h('dt', {}, f.label), h('dd', {}, f.value)),
        ),
      ),
    ),
  );
}
