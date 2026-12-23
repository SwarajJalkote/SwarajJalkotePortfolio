export const clamp = (i: number, count: number) => Math.min(Math.max(i, 0), count - 1);

export const moveIndex = (current: number, delta: number, count: number) =>
  clamp(current + delta, count);

/** Position of node `i` along the rail, 0 to 100. */
export const positionPercent = (i: number, count: number) =>
  count <= 1 ? 50 : (i / (count - 1)) * 100;

/** Nearest node for a pointer ratio along the rail (0 = first node, 1 = last). */
export const indexFromRatio = (ratio: number, count: number) =>
  clamp(Math.round(ratio * (count - 1)), count);
