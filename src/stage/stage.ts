import posterUrl from '../media/cafe-poster.webp';
import webmUrl from '../media/cafe-loop.webm';
import mp4Url from '../media/cafe-loop.mp4';
import { currentVariant } from './variant';

// Referenced by URL (not imported) so the 4K files are only fetched when picked.
const webm4kUrl = new URL('../media/cafe-loop-4k.webm', import.meta.url).href;
const mp44kUrl = new URL('../media/cafe-loop-4k.mp4', import.meta.url).href;

const LOADING_TIMEOUT_MS = 10_000;

/** Adds <source> children, WebM first. `onAllFailed` runs once every source has failed to load. */
export function addSources(
  video: HTMLVideoElement,
  sources: readonly (readonly [src: string, type: string])[],
  onAllFailed: () => void,
): void {
  let failed = 0;
  for (const [src, type] of sources) {
    const source = document.createElement('source');
    source.src = src;
    source.type = type;
    // A failed <source> fires "error" on the source itself (it does not bubble to the video).
    source.addEventListener('error', () => {
      failed += 1;
      if (failed === sources.length) onAllFailed();
    });
    video.append(source);
  }
}

/** Adds the looping cafe video above the poster. The poster stays as the fallback. */
export function mountVideo(stage: HTMLElement, loadingText: string): HTMLVideoElement {
  stage.querySelector('#cafe-video')?.remove();
  stage.querySelector('#loading')?.remove();
  const video = document.createElement('video');
  video.id = 'cafe-video';
  video.autoplay = true;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.poster = posterUrl;
  video.setAttribute('aria-hidden', 'true');
  video.tabIndex = -1;

  const uhd = currentVariant(stage) === 'uhd';
  addSources(
    video,
    [
      [uhd ? webm4kUrl : webmUrl, 'video/webm'],
      [uhd ? mp44kUrl : mp4Url, 'video/mp4'],
    ],
    () => clearLoading(),
  );

  const loading = document.createElement('div');
  loading.id = 'loading';
  loading.setAttribute('role', 'status');
  loading.textContent = loadingText;
  stage.append(loading);
  const clearLoading = () => loading.remove();
  video.addEventListener('playing', clearLoading, { once: true });
  setTimeout(clearLoading, LOADING_TIMEOUT_MS);

  video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
  stage.querySelector('#poster')?.after(video);
  void video.play().catch(() => {
    /* autoplay blocked: the poster remains visible */
  });
  return video;
}
