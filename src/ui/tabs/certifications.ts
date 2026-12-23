import type { Certification, Content } from '../../content';
import { formatMonth } from '../../lib/dates';
import { h, link, svg } from '../dom';

type Labels = Content['ui']['labels'];

const badgeUrls = import.meta.glob<string>('../../media/badges/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

const badgeFor = (id?: string) =>
  id ? Object.entries(badgeUrls).find(([path]) => path.endsWith(`/${id}.png`))?.[1] : undefined;

const CERT_ICON = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="2" width="14" height="10" fill="#fcedd8" stroke="#472817"/><rect x="3" y="4" width="10" height="1" fill="#87583a"/><rect x="3" y="6" width="7" height="1" fill="#dcbd99"/><rect x="3" y="8" width="5" height="1" fill="#dcbd99"/><rect x="10" y="9" width="3" height="3" fill="#aa3c29"/><rect x="10" y="12" width="1" height="3" fill="#aa3c29"/><rect x="12" y="12" width="1" height="3" fill="#aa3c29"/></svg>`;

/** Generic pixel certificate for credentials without a badge image. */
function certificateIcon(): HTMLElement {
  return svg('div', { class: 'cert__badge cert__badge--icon', 'aria-hidden': 'true' }, CERT_ICON);
}

function row(c: Certification, labels: Labels): HTMLElement {
  const columns = labels.certColumns;
  const url = badgeFor(c.credlyBadgeId);
  const badge = url
    ? h('img', {
        class: 'cert__badge',
        src: url,
        alt: '',
        width: '96',
        height: '96',
        loading: 'lazy',
      })
    : certificateIcon();
  const proof = c.verifyUrl
    ? link(labels.verify, c.verifyUrl, { class: 'btn' })
    : c.credentialId
      ? h('span', {}, `${labels.credentialId}: ${c.credentialId}`)
      : h('span', {}, labels.notProvided);
  return h(
    'tr',
    { class: 'cert' },
    h('td', { 'data-label': columns[0] }, badge),
    h('th', { scope: 'row', 'data-label': columns[1] }, c.name),
    h('td', { 'data-label': columns[2] }, c.issuer),
    h(
      'td',
      { class: 'cert__issued', 'data-label': columns[3] },
      c.issued ? formatMonth(c.issued) : labels.notProvided,
    ),
    h('td', { 'data-label': columns[4] }, proof),
  );
}

export function renderCertifications({ certifications, ui }: Content): HTMLElement {
  return h(
    'div',
    { class: 'tab tab--certifications' },
    h(
      'div',
      { class: 'table-wrap' },
      h(
        'table',
        { class: 'cert-table' },
        h(
          'thead',
          {},
          h('tr', {}, ...ui.labels.certColumns.map((name) => h('th', { scope: 'col' }, name))),
        ),
        h('tbody', {}, ...certifications.items.map((c) => row(c, ui.labels))),
      ),
    ),
  );
}
