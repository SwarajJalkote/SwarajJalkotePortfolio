export interface SimpleStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Storage that never throws. Browsers can refuse site data entirely (reading `localStorage` throws a SecurityError)
 * or reject writes (quota, private mode). In both cases the site keeps working and just forgets after the visit.
 */
export function safeStorage(open: () => SimpleStorage): SimpleStorage {
  const memory = new Map<string, string>();
  let real: SimpleStorage | null = null;
  try {
    real = open();
  } catch {
    real = null;
  }
  return {
    getItem(key) {
      try {
        const value = real?.getItem(key);
        if (value != null) return value;
      } catch {
        /* fall through to memory */
      }
      return memory.get(key) ?? null;
    },
    setItem(key, value) {
      memory.set(key, value);
      try {
        real?.setItem(key, value);
      } catch {
        /* kept in memory */
      }
    },
    removeItem(key) {
      memory.delete(key);
      try {
        real?.removeItem(key);
      } catch {
        /* nothing to remove */
      }
    },
  };
}

export const localStore = (): SimpleStorage => safeStorage(() => window.localStorage);
export const sessionStore = (): SimpleStorage => safeStorage(() => window.sessionStorage);
