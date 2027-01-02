import type { Content } from '../content/types';

export function mountJsonLd(content: Content): void {
  const { profile, skills, certifications, projects, links, site } = content;
  const sameAs = links.items
    .filter((link) => link.url.startsWith('https://'))
    .map((link) => link.url);
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: profile.name,
        url: site.url,
        description: profile.tagline,
      },
      {
        '@type': 'Person',
        name: profile.fullName,
        jobTitle: profile.title,
        worksFor: { '@type': 'Organization', name: profile.company },
        homeLocation: { '@type': 'Place', name: profile.location },
        url: site.url,
        description: profile.tagline,
        sameAs,
        knowsAbout: skills.groups.flatMap((group) => group.items),
        hasCredential: certifications.items.map((certification) => ({
          '@type': 'EducationalOccupationalCredential',
          name: certification.name,
          credentialCategory: 'certification',
          recognizedBy: { '@type': 'Organization', name: certification.issuer },
          ...(certification.verifyUrl ? { url: certification.verifyUrl } : {}),
        })),
      },
      ...projects.items.map((project) => ({
        '@type': 'SoftwareSourceCode',
        name: project.name,
        description: project.summary,
        codeRepository: project.repoUrl,
        ...(project.demoUrl ? { url: project.demoUrl } : {}),
        author: { '@type': 'Person', name: profile.fullName },
        programmingLanguage: project.stack,
      })),
    ],
  };

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  document.head.append(script);
}
