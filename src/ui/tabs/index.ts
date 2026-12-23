import type { Content } from '../../content';
import { renderAbout } from './about';
import { renderCertifications } from './certifications';
import { renderExperience } from './experience';
import { renderLinks } from './links';
import { renderProjects } from './projects';
import { renderSkills } from './skills';

export function renderTab(id: string, content: Content): HTMLElement {
  switch (id) {
    case 'about':
      return renderAbout(content);
    case 'skills':
      return renderSkills(content);
    case 'experience':
      return renderExperience(content);
    case 'certifications':
      return renderCertifications(content);
    case 'projects':
      return renderProjects(content);
    case 'links':
      return renderLinks(content);
    default:
      throw new Error(`Unknown tab: ${id}`);
  }
}
