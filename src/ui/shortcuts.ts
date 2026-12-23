/** "1" opens the first tab, "2" the second, and so on. Anything else is not a shortcut. */
export function tabForKey(key: string, tabIds: string[]): string | null {
  if (!/^[1-9]$/.test(key)) return null;
  return tabIds[Number(key) - 1] ?? null;
}

export function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable === true;
}
