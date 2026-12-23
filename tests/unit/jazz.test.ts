import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createJazz, STORAGE_KEY } from '../../src/audio/jazz';

function fakeAudio(opts: { rejectPlay?: boolean } = {}) {
  return {
    loop: false,
    paused: true,
    play: vi.fn(async function (this: { paused: boolean }) {
      if (opts.rejectPlay) throw new Error('blocked');
      this.paused = false;
    }),
    pause: vi.fn(function (this: { paused: boolean }) {
      this.paused = true;
    }),
  };
}

const flush = async () => {
  for (let i = 0; i < 6; i++) await Promise.resolve();
};

const gesture = (target: Element = document.body) =>
  target.dispatchEvent(new Event('pointerup', { bubbles: true }));

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
});

describe('jazz', () => {
  it('defaults to paused and never autoplays', () => {
    const audio = fakeAudio();
    const jazz = createJazz({ audio, storage: localStorage });
    gesture();
    expect(jazz.playing).toBe(false);
    expect(audio.play).not.toHaveBeenCalled();
    expect(audio.loop).toBe(true);
  });

  it('toggle plays and pauses, persists the choice and notifies listeners', async () => {
    const audio = fakeAudio();
    const jazz = createJazz({ audio, storage: localStorage });
    const states: boolean[] = [];
    jazz.onChange((p) => states.push(p));

    await jazz.toggle();
    expect(jazz.playing).toBe(true);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('on');

    await jazz.toggle();
    expect(jazz.playing).toBe(false);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('off');
    expect(states).toEqual([true, false]);
  });

  it('resumes a saved "on" choice on the first user gesture only', async () => {
    localStorage.setItem(STORAGE_KEY, 'on');
    const audio = fakeAudio();
    const jazz = createJazz({ audio, storage: localStorage });
    expect(audio.play).not.toHaveBeenCalled();

    gesture();
    await flush();
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(jazz.playing).toBe(true);

    gesture();
    expect(audio.play).toHaveBeenCalledTimes(1);
  });

  it('does not auto-resume when the first gesture is on an audio toggle', () => {
    localStorage.setItem(STORAGE_KEY, 'on');
    const audio = fakeAudio();
    createJazz({ audio, storage: localStorage });
    const btn = document.createElement('button');
    btn.setAttribute('data-audio-toggle', '');
    document.body.append(btn);
    gesture(btn);
    expect(audio.play).not.toHaveBeenCalled();
  });

  it('stays paused when the browser blocks playback', async () => {
    const audio = fakeAudio({ rejectPlay: true });
    const jazz = createJazz({ audio, storage: localStorage });
    await jazz.toggle();
    expect(jazz.playing).toBe(false);
  });

  it('keeps waiting for a gesture the browser accepts: a refused attempt does not use up the resume', async () => {
    localStorage.setItem(STORAGE_KEY, 'on');
    let allow = false;
    const audio = fakeAudio();
    audio.play = vi.fn(async function (this: { paused: boolean }) {
      if (!allow) throw new Error('NotAllowedError');
      this.paused = false;
    });
    const jazz = createJazz({ audio, storage: localStorage });

    gesture();
    await flush();
    await flush();
    expect(jazz.playing).toBe(false);

    allow = true;
    gesture();
    await flush();
    await flush();
    expect(jazz.playing).toBe(true);
    expect(audio.play).toHaveBeenCalledTimes(2);

    gesture();
    expect(audio.play).toHaveBeenCalledTimes(2);
  });
});
