const NIGHT_STARTS_AT = 19;
const NIGHT_ENDS_AT = 6;

/** Night is 19:00 to 06:00 by the visitor's own clock. */
export function isNightTime(now: Date): boolean {
  const hour = now.getHours();
  return hour >= NIGHT_STARTS_AT || hour < NIGHT_ENDS_AT;
}

/** Milliseconds until the next change between day and night. Always above zero. */
export function msUntilSwitch(now: Date): number {
  const next = new Date(now);
  if (isNightTime(now)) {
    if (now.getHours() >= NIGHT_STARTS_AT) next.setDate(next.getDate() + 1);
    next.setHours(NIGHT_ENDS_AT, 0, 0, 0);
  } else {
    next.setHours(NIGHT_STARTS_AT, 0, 0, 0);
  }
  return next.getTime() - now.getTime();
}
