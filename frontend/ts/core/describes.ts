/** Words that turn a few terms into a sentence. */
const SENTENCE = new Set('a an the for with without that which who to in on from my i me need want can could should like something'.split(' '));

/** Whether someone describes what they need, instead of searching for a name or a few terms. */
export function describes(text: string): boolean {
  const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return words.length >= 5 || (words.length >= 3 && words.some(word => SENTENCE.has(word)));
}
