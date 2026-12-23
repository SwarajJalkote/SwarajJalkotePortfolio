const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Whole-number value of a count-up at `progress` (0 to 1), ending exactly on the target. */
export function countValue(target: number, progress: number): number {
  const p = Math.min(Math.max(progress, 0), 1);
  return Math.round(target * easeOutCubic(p));
}

/** Animates `onValue` from 0 to `target`. With `instant` it jumps straight to the end. */
export function countUp(
  target: number,
  onValue: (value: number) => void,
  { durationMs = 900, instant = false } = {},
): void {
  if (instant) {
    onValue(target);
    return;
  }
  const start = performance.now();
  const tick = (now: number) => {
    const progress = (now - start) / durationMs;
    onValue(countValue(target, progress));
    if (progress < 1) requestAnimationFrame(tick);
  };
  onValue(0);
  requestAnimationFrame(tick);
}
