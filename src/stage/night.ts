import { addSources } from './stage';
import { currentVariant } from './variant';
import { prefersReducedMotion } from '../lib/mode';

// Referenced by URL (not imported) so none of the night media is fetched until the lights first go off.
const media = (name: string) => new URL(`../media/${name}`, import.meta.url).href;

const FADE_CLASS = 'night-layer';

/**
 * The night scene: a night poster and a night video layered above the day ones and faded in when the lights go off.
 * They are created on first use, start where the day video was so the scene does not jump, and only one video plays
 * at a time. With reduced motion only the poster is shown.
 */
export function createNight(stage: HTMLElement): {
  set(night: boolean): void;
  toggle(): void;
  reset(): void;
} {
  let poster: HTMLImageElement | null = null;
  let video: HTMLVideoElement | null = null;
  const dayVideo = () => stage.querySelector<HTMLVideoElement>('#cafe-video');

  const mountPoster = () => {
    poster = document.createElement('img');
    poster.id = 'poster-night';
    poster.className = FADE_CLASS;
    poster.alt = '';
    poster.setAttribute('aria-hidden', 'true');
    poster.draggable = false;
    poster.src = media('cafe-night-poster.webp');
    (stage.querySelector('#cafe-video') ?? stage.querySelector('#poster'))?.after(poster);
  };

  const mountVideo = () => {
    const uhd = currentVariant(stage) === 'uhd';
    const name = `cafe-night-loop${uhd ? '-4k' : ''}`;
    const el = document.createElement('video');
    el.id = 'cafe-video-night';
    el.className = FADE_CLASS;
    el.muted = true;
    el.loop = true;
    el.playsInline = true;
    el.preload = 'auto';
    el.setAttribute('aria-hidden', 'true');
    el.tabIndex = -1;
    addSources(
      el,
      [
        [media(`${name}.webm`), 'video/webm'],
        [media(`${name}.mp4`), 'video/mp4'],
      ],
      () => {},
    );
    el.addEventListener('loadedmetadata', () => {
      const day = dayVideo();
      if (day && day.currentTime < el.duration) el.currentTime = day.currentTime;
    });
    el.addEventListener('playing', () => {
      el.classList.add('is-playing');
      if (stage.classList.contains('is-night')) dayVideo()?.pause();
    });
    poster?.after(el);
    video = el;
    void el.play().catch(() => {
      /* autoplay blocked: the night poster remains visible */
    });
  };

  const lightsOff = () => {
    if (!poster) mountPoster();
    if (!video && !prefersReducedMotion()) mountVideo();
    else if (video?.readyState) {
      const day = dayVideo();
      if (day) video.currentTime = day.currentTime;
      void video.play().catch(() => {});
      day?.pause();
    }
  };

  const lightsOn = () => {
    const day = dayVideo();
    if (video && day) {
      day.currentTime = video.currentTime;
      void day.play().catch(() => {});
    }
    video?.pause();
  };

  const set = (night: boolean) => {
    if (stage.classList.contains('is-night') === night) return;
    stage.classList.toggle('is-night', night);
    if (night) lightsOff();
    else lightsOn();
  };

  return {
    set,
    toggle: () => set(!stage.classList.contains('is-night')),
    /** Back to daytime with the night layers removed, e.g. when the stage gives way to the list layout. */
    reset() {
      stage.classList.remove('is-night');
      poster?.remove();
      video?.remove();
      poster = video = null;
    },
  };
}
