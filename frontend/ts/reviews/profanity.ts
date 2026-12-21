/** The server refuses these as well (`shelf/web/feedback.py`); here the visitor hears it while typing. */
const BLOCKED = new Set([
  'asshole', 'assholes', 'bastard', 'bastards', 'bitch', 'bitches', 'bitching',
  'bullshit', 'cunt', 'cunts', 'fuck', 'fucked', 'fucker', 'fuckers', 'fucking', 'fucks',
  'motherfucker', 'motherfuckers', 'motherfucking', 'shit', 'shits', 'shitting', 'shitty',
]);

export function containsProfanity(text: string): boolean {
  const words = text.normalize('NFKC').replace(/\p{Cf}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.some(word => BLOCKED.has(word));
}
