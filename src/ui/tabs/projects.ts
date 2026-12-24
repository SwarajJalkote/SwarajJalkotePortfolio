import type { CaseStudy, Content, ProjectItem } from '../../content';
import { newestFirst } from '../../lib/order';
import { carousel } from '../carousel';
import { card, chips, h, link, section, svg } from '../dom';

type Labels = Content['ui']['labels'];

const TRAY = `<svg viewBox="0 0 32 20" width="256" height="160" shape-rendering="crispEdges" aria-hidden="true">
<rect x="2" y="12" width="28" height="3" fill="#87583a"/><rect x="4" y="15" width="24" height="2" fill="#5a3927"/>
<rect x="2" y="10" width="2" height="2" fill="#87583a"/><rect x="28" y="10" width="2" height="2" fill="#87583a"/>
<rect x="6" y="11" width="20" height="1" fill="#dcbd99"/>
<rect x="12" y="3" width="1" height="3" fill="#dcbd99"/><rect x="16" y="1" width="1" height="4" fill="#dcbd99"/><rect x="20" y="3" width="1" height="3" fill="#dcbd99"/>
</svg>`;

function projectCard(p: ProjectItem, labels: Labels): HTMLElement {
  return card(
    h('h3', { class: 'card__title' }, p.name),
    h('p', {}, p.summary),
    chips(p.stack),
    h(
      'p',
      { class: 'actions' },
      link(labels.repository, p.repoUrl, { class: 'btn' }),
      p.demoUrl ? link(labels.demo, p.demoUrl, { class: 'btn' }) : null,
    ),
  );
}

function caseCard(c: CaseStudy, labels: Labels): HTMLElement {
  const row = (term: string, text: string) => [h('dt', {}, term), h('dd', {}, text)];
  return h(
    'article',
    { class: 'card case' },
    h('h3', { class: 'card__title' }, c.title),
    h('p', { class: 'muted' }, c.context),
    h(
      'dl',
      { class: 'case__facts' },
      ...row(labels.problem, c.problem),
      ...row(labels.approach, c.approach),
      ...row(labels.result, c.result),
    ),
    chips(c.stack),
  );
}

const slides = (items: HTMLElement[], name: string, labels: Labels) =>
  carousel(items, {
    name,
    previous: labels.previousProject,
    next: labels.nextProject,
    position: labels.projectPosition,
  });

export function renderProjects({ projects, ui }: Content): HTMLElement {
  const personal = projects.items.length
    ? slides(
        newestFirst(projects.items).map((p) => projectCard(p, ui.labels)),
        ui.labels.personalProjects,
        ui.labels,
      )
    : h(
        'div',
        { class: 'empty' },
        svg('div', { class: 'empty__art' }, TRAY),
        h('h3', { class: 'card__title' }, ui.projectsEmpty.title),
        h('p', {}, ui.projectsEmpty.body),
      );
  return h(
    'div',
    { class: 'tab tab--projects' },
    section('personal-projects', ui.labels.personalProjects, personal),
    section(
      'selected-work',
      ui.labels.selectedWork,
      slides(
        newestFirst(projects.caseStudies).map((c) => caseCard(c, ui.labels)),
        ui.labels.selectedWork,
        ui.labels,
      ),
    ),
  );
}
