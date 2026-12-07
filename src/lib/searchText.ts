/** Lowercase, accents removed: "Bière" and "biere" read the same. */
export function normalizeText(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function words(value: string): string[] {
  return normalizeText(value).split(/[^a-z0-9]+/).filter(Boolean);
}

/** Whether every word of the query starts a word of the text: "bière"
 * finds "bières artisanales", "bil" finds "Billard", but "bière" no longer
 * finds "Billard" just because they share a few letters. Queries shorter
 * than 2 characters match nothing. */
export function matchesSearchText(text: string, query: string): boolean {
  const queryWords = words(query);
  if (queryWords.length === 0 || queryWords.join("").length < 2) return false;
  const textWords = words(text);
  return queryWords.every((q) => textWords.some((w) => w.startsWith(q)));
}
