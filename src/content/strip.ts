/** Recursively drops keys starting with an underscore (editorial notes in the JSON files). */
export function stripNotes<T>(value: T): T {
  if (Array.isArray(value)) return value.map((v) => stripNotes(v)) as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (!k.startsWith('_')) out[k] = stripNotes(v);
    }
    return out as T;
  }
  return value;
}
