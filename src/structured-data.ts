import { content } from './content';

const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
const siteUrl = canonical?.href ?? content.site.url;
const sameAs = content.links.items
  .filter((link) => link.url.startsWith('https://'))
  .map((link) => link.url);

const data = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: content.profile.name,
      url: siteUrl,
      description: content.profile.tagline,
    },
    {
      '@type': 'Person',
      name: content.profile.fullName,
      jobTitle: content.profile.title,
      worksFor: { '@type': 'Organization', name: content.profile.company },
      homeLocation: { '@type': 'Place', name: content.profile.location },
      url: siteUrl,
      description: content.profile.tagline,
      sameAs,
      knowsAbout: content.skills.groups.flatMap((group) => group.items),
      hasCredential: content.certifications.items.map((certification) => ({
        '@type': 'EducationalOccupationalCredential',
        name: certification.name,
        credentialCategory: 'certification',
        recognizedBy: { '@type': 'Organization', name: certification.issuer },
        ...(certification.verifyUrl ? { url: certification.verifyUrl } : {}),
      })),
    },
    ...content.projects.items.map((project) => ({
      '@type': 'SoftwareSourceCode',
      name: project.name,
      description: project.summary,
      codeRepository: project.repoUrl,
      ...(project.demoUrl ? { url: project.demoUrl } : {}),
      author: { '@type': 'Person', name: content.profile.fullName },
      programmingLanguage: project.stack,
    })),
  ],
};

const script = document.createElement('script');
script.type = 'application/ld+json';
script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
document.head.append(script);
