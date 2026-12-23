import { content } from '../content';
import { resumeUrl } from './tabs/links';

export function downloadResume(): void {
  const a = document.createElement('a');
  a.href = resumeUrl(content.links.resume.file);
  a.download = '';
  document.body.append(a);
  a.click();
  a.remove();
}
