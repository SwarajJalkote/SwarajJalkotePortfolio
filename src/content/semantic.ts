import type { Content } from './types.ts';
import { formatMonth, formatRange } from '../lib/dates.ts';
import { newestFirst } from '../lib/order.ts';
import { safeHref } from '../lib/url.ts';

export const escapeHtml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const e = escapeHtml;
const ul = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const ext = (label: string, href: string) =>
  `<a href="${e(safeHref(href))}" rel="noopener noreferrer">${e(label)}</a>`;

/**
 * Plain, semantic HTML of the whole site, written into the page at build time for screen readers,
 * crawlers and no-JS visitors. The email address is left out on purpose: it is added by JS.
 */
export function renderSemantic(c: Content): string {
  const { profile, about, skills, experience, projects, certifications, links } = c;
  const L = c.ui.labels;
  const tab = (id: string) => c.ui.tabs.find((t) => t.id === id)?.label ?? id;

  const aboutHtml = `<section><h2>${e(tab('about'))}</h2>${about.paragraphs.map((p) => `<p>${e(p)}</p>`).join('')}
<h3>${e(L.impact)}</h3>${ul(about.impact.map((x) => `${e(x.prefix + x.value + x.suffix)} ${e(x.label)}`))}
<h3>${e(L.quickFacts)}</h3>${ul(about.quickFacts.map((f) => `${e(f.label)}: ${e(f.value)}`))}
<h3>${e(L.languages)}</h3>${ul(about.languages.map(e))}
<h3>${e(L.education)}</h3>${ul(about.education.map((d) => `${e(d.degree)}, ${e(d.school)} (${e(d.years)}${d.detail ? `, ${e(d.detail)}` : ''})`))}</section>`;

  const skillsHtml = `<section><h2>${e(tab('skills'))}</h2>${skills.groups
    .map((g) => `<p><strong>${e(g.name)}:</strong> ${g.items.map(e).join(', ')}</p>`)
    .join('')}</section>`;

  const experienceHtml = `<section><h2>${e(tab('experience'))}</h2>${[...experience.companies]
    .reverse()
    .map(
      (co) => `<article><h3>${e(co.company)}</h3>
<p>${e(co.role)}, ${e(formatRange(co.start, co.end, L.present))}. ${e(co.location)}. ${e(co.domain)}.</p>
${co.highlights.length ? ul(co.highlights.map(e)) : ''}
${
  co.stages?.length
    ? `<h4>${e(L.engagements)}</h4>${ul(
        co.stages.map(
          (s) =>
            `<strong>${e(s.name)}</strong> (${e(formatRange(s.start, s.end, L.present))}): ${e(s.summary)}${
              s.highlights?.length ? ul(s.highlights.map(e)) : ''
            }`,
        ),
      )}`
    : ''
}
<p>${e(L.skills)}: ${e(co.skills.join(', '))}</p></article>`,
    )
    .join('')}</section>`;

  const projectsHtml = `<section><h2>${e(tab('projects'))}</h2><h3>${e(L.personalProjects)}</h3>${
    projects.items.length
      ? ul(
          newestFirst(projects.items).map(
            (p) =>
              `${ext(p.name, p.repoUrl)}: ${e(p.summary)} (${e(p.stack.join(', '))})${
                p.demoUrl ? ` — ${ext(L.demo, p.demoUrl)}` : ''
              }`,
          ),
        )
      : `<p>${e(c.ui.projectsEmpty.title)}. ${e(c.ui.projectsEmpty.body)}</p>`
  }<h3>${e(L.selectedWork)}</h3>${ul(
    newestFirst(projects.caseStudies).map(
      (cs) =>
        `<strong>${e(cs.title)}</strong> (${e(cs.context)}). ${e(L.problem)}: ${e(cs.problem)} ${e(L.approach)}: ${e(cs.approach)} ${e(L.result)}: ${e(cs.result)}`,
    ),
  )}</section>`;

  const certsHtml = `<section><h2>${e(tab('certifications'))}</h2>${ul(
    certifications.items.map((x) => {
      const dates = [
        x.issued ? `${e(L.issued)} ${formatMonth(x.issued)}` : '',
        x.expires ? `${e(L.expires)} ${formatMonth(x.expires)}` : '',
      ]
        .filter(Boolean)
        .join(', ');
      const proof = x.verifyUrl
        ? ext(L.verify, x.verifyUrl)
        : x.credentialId
          ? `${e(L.credentialId)} ${e(x.credentialId)}`
          : '';
      return `${e(x.name)}, ${e(x.issuer)}${dates ? ` (${dates})` : ''} ${proof}`.trim();
    }),
  )}</section>`;

  // One inline row, as on the resume. The email is appended by JS (see lib/email.ts), and the CV download sits apart
  // so it can be hidden when the page is printed into the CV itself.
  const linksHtml = `<section><h2>${e(L.links)}</h2><p id="sr-links">${links.items
    .filter((l) => !l.url.startsWith('mailto:'))
    .map((l) => ext(l.label, l.url))
    .join(
      ' | ',
    )}</p><p class="no-print"><a href="/${e(links.resume.file)}" download>${e(links.resume.label)}</a></p></section>`;

  return `<h1>${e(profile.name)}</h1><p>${e(profile.fullName)}, ${e(profile.title)}, ${e(profile.company)}. ${e(profile.location)}.</p><p>${e(profile.tagline)}</p>
${aboutHtml}${skillsHtml}${experienceHtml}${projectsHtml}${certsHtml}${linksHtml}`;
}
