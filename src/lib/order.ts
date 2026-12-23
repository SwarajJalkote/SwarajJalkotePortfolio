/** A copy of the list sorted newest first. Equal years keep the order they were written in. */
export const newestFirst = <T extends { year: number }>(items: readonly T[]): T[] =>
  [...items].sort((a, b) => b.year - a.year);
