import type { Content } from '../content';

export interface NavHandle {
  el: HTMLElement;
  setActive(tabId: string | null): void;
  setAudioState(playing: boolean): void;
  onAudioToggle(cb: () => void): void;
}

export function mountNav(stage: HTMLElement, ui: Content['ui'], heightPercent: number): NavHandle {
  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', ui.labels.mainNav);
  nav.style.height = `${heightPercent}%`;

  const tabs = document.createElement('div');
  tabs.className = 'nav__tabs';
  const links = new Map<string, HTMLAnchorElement>();
  for (const tab of ui.tabs) {
    const a = document.createElement('a');
    a.className = 'tag';
    a.href = `#${tab.id}`;
    a.textContent = tab.label;
    a.dataset.tab = tab.id;
    links.set(tab.id, a);
    tabs.append(a);
  }

  const audio = document.createElement('div');
  audio.className = 'nav__audio';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'tag tag--button';
  toggle.id = 'audio-toggle';
  toggle.setAttribute('data-audio-toggle', '');
  toggle.textContent = ui.audio.play;
  toggle.setAttribute('aria-label', `${ui.audio.play} ${ui.audio.label}`);
  toggle.setAttribute('aria-pressed', 'false');
  audio.append(toggle);

  nav.append(tabs, audio);
  stage.append(nav);

  let audioCb: () => void = () => {};
  toggle.addEventListener('click', () => audioCb());

  return {
    el: nav,
    setActive(tabId) {
      for (const [id, a] of links) {
        if (id === tabId) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      }
    },
    setAudioState(playing) {
      const word = playing ? ui.audio.pause : ui.audio.play;
      toggle.textContent = word;
      toggle.setAttribute('aria-label', `${word} ${ui.audio.label}`);
      toggle.setAttribute('aria-pressed', String(playing));
    },
    onAudioToggle(cb) {
      audioCb = cb;
    },
  };
}
