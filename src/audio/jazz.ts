export const STORAGE_KEY = 'cafe:jazz';
const TOGGLE_SELECTOR = '[data-audio-toggle]';

export interface AudioLike {
  loop: boolean;
  paused: boolean;
  play(): Promise<void>;
  pause(): void;
}

export interface Jazz {
  readonly playing: boolean;
  toggle(): Promise<void>;
  onChange(cb: (playing: boolean) => void): void;
}

/**
 * Looping background jazz. Always starts paused. A saved "on" choice resumes on the first
 * user gesture, because browsers block autoplay before that.
 */
export function createJazz({
  audio,
  storage,
}: {
  audio: AudioLike;
  storage: Pick<Storage, 'getItem' | 'setItem'>;
}): Jazz {
  audio.loop = true;
  const listeners: Array<(playing: boolean) => void> = [];
  let playing = false;

  const set = (value: boolean) => {
    if (playing === value) return;
    playing = value;
    listeners.forEach((cb) => cb(playing));
  };

  const start = async () => {
    try {
      await audio.play();
      set(true);
    } catch {
      set(false);
    }
  };

  if (storage.getItem(STORAGE_KEY) === 'on') {
    // Touch "pointerdown" does not count as a user gesture, "pointerup" and "click" do. A refused attempt keeps waiting.
    const events = ['pointerup', 'click', 'keydown'];
    let attempting = false;
    const stopWaiting = () =>
      events.forEach((ev) => document.removeEventListener(ev, resume, true));
    const resume = async (e: Event) => {
      // The toggle itself handles a gesture on it.
      if ((e.target as Element | null)?.closest?.(TOGGLE_SELECTOR)) return stopWaiting();
      if (attempting) return;
      attempting = true;
      await start();
      attempting = false;
      if (playing) stopWaiting();
    };
    events.forEach((ev) => document.addEventListener(ev, resume, true));
  }

  return {
    get playing() {
      return playing;
    },
    async toggle() {
      if (playing) {
        audio.pause();
        set(false);
        storage.setItem(STORAGE_KEY, 'off');
      } else {
        await start();
        if (playing) storage.setItem(STORAGE_KEY, 'on');
      }
    },
    onChange(cb) {
      listeners.push(cb);
    },
  };
}
