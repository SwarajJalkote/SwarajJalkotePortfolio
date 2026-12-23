const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2025-08" or "2026-11-14" becomes "Aug 2025" / "Nov 2026". */
export function formatMonth(value: string): string {
  const [year, month] = value.split('-');
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

export function formatRange(start: string, end: string | null, present: string): string {
  return `${formatMonth(start)} – ${end ? formatMonth(end) : present}`;
}
