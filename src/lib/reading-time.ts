/**
 * Reading-time estimate.
 *
 * Persian word boundaries are whitespace; tokens without letters or digits
 * (punctuation, separators) do not count. 200 words per minute is a rough
 * long-form average and only ever shown as a whole number.
 */
export function countWords(text: string): number {
  return text
    .split(/\s+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

export function readingMinutes(text: string, wordsPerMinute = 200): number {
  return Math.max(1, Math.ceil(countWords(text) / wordsPerMinute));
}