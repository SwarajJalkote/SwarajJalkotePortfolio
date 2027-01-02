import './styles/tokens.css';
import './styles/base.css';
import './styles/stage.css';
import './styles/nav.css';
import './styles/hotspots.css';
import './styles/panel.css';
import './styles/timeline.css';
import './styles/extras.css';
import './styles/list.css';
import './styles/rotate.css';
import { content, hotspotConfig } from './content';
import { mountNav } from './ui/nav';
import { mountPanel } from './ui/panel';
import { startRouter, parseHash, type Route } from './ui/router';
import { downloadResume } from './ui/actions';
import { createJazz } from './audio/jazz';
import { localStore } from './lib/storage';
import { feedCats } from './ui/cats';
import { showFirstVisitHint } from './ui/hint';
import { mountPlate } from './ui/plate';
import { mountRotatePrompt } from './ui/rotate';
import { isTypingTarget, tabForKey } from './ui/shortcuts';
import { appendEmailLink } from './lib/email';
import { isNightTime, msUntilSwitch } from './lib/daytime';
import { createNight } from './stage/night';
import { mountVideo } from './stage/stage';
import { mountHotspots } from './stage/hotspots';
import { LIST_QUERY, isListMode, prefersReducedMotion } from './lib/mode';
import { mountJsonLd } from './lib/jsonld';
import jazzUrl from './media/jazz.mp3';
import './structured-data';

mountJsonLd(content);

const stage = document.querySelector<HTMLElement>('#stage')!;
const debug = new URLSearchParams(location.search).get('debug') === 'hotspots';
const navHeight = hotspotConfig.stage.navHeightPercent;
const tabIds = content.ui.tabs.map((t) => t.id);

const night = createNight(stage);
// The lights follow the visitor's clock (night from 19:00) until they touch the lamps themselves.
let lightsByHand = false;
let clockTimer: ReturnType<typeof setTimeout> | undefined;
const followClock = () => {
  if (!lightsByHand && !isListMode()) night.set(isNightTime(new Date()));
};
const watchClock = () => {
  clearTimeout(clockTimer);
  followClock();
  // A second past the boundary, so the clock has certainly crossed it.
  clockTimer = setTimeout(watchClock, msUntilSwitch(new Date()) + 1000);
};
// Video is only for the stage layout, and never with reduced motion.
const syncVideo = () => {
  const existing = stage.querySelector('#cafe-video');
  if (isListMode() || prefersReducedMotion()) {
    existing?.remove();
    night.reset();
    stage.querySelector('#loading')?.remove();
  } else if (!existing) mountVideo(stage, content.ui.loading);
};
syncVideo();
watchClock();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) watchClock(); // timers are unreliable while a tab sleeps
});

const nav = mountNav(stage, content.ui, navHeight);

const audioEl = document.createElement('audio');
audioEl.preload = 'none';
audioEl.src = jazzUrl;
audioEl.hidden = true;
document.body.append(audioEl);
const jazz = createJazz({ audio: audioEl, storage: localStore() });
jazz.onChange((playing) => nav.setAudioState(playing));
nav.onAudioToggle(() => void jazz.toggle());

const hotspotLayer = mountHotspots(
  stage,
  hotspotConfig.hotspots,
  (h) => {
    switch (h.action.type) {
      case 'tab':
        router.navigate({ tab: h.action.id, section: h.action.section });
        break;
      case 'download-resume':
        downloadResume();
        break;
      case 'audio-toggle':
        void jazz.toggle();
        break;
      case 'easter-egg':
        if (h.action.id === 'toggle-lights') {
          lightsByHand = true;
          night.toggle();
        } else feedCats(stage, h, content.ui.meow);
        break;
    }
  },
  debug,
);

mountPlate(hotspotLayer, content, () => router.navigate({ tab: 'links', section: 'contact' }));

const panel = mountPanel(
  stage,
  content,
  nav.el,
  navHeight,
  () => router.navigate(null),
  isListMode,
);

// List mode has no plain cafe to return to, so it always shows a tab (the first by default).
let current: Route | null = null;
const apply = (route: Route | null) => {
  current = route;
  const shown = route ?? (isListMode() ? { tab: tabIds[0] } : null);
  nav.setActive(shown?.tab ?? null);
  if (shown) panel.show(shown);
  else panel.hide();
};
const router = startRouter(tabIds, apply);

window.matchMedia(LIST_QUERY).addEventListener('change', () => {
  panel.hide();
  syncVideo();
  lightsByHand = false;
  followClock();
  apply(current ?? parseHash(location.hash, tabIds));
});

appendEmailLink();

showFirstVisitHint(stage, hotspotLayer, content.ui.hint, localStore(), prefersReducedMotion());

mountRotatePrompt(content.ui.rotate, () => [stage]);

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
  const tab = tabForKey(e.key, tabIds);
  if (tab) router.navigate({ tab });
});
