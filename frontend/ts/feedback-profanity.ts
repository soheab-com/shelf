const blockedWords = new Set([
  'asshole', 'assholes', 'bastard', 'bastards', 'bitch', 'bitches', 'bitching',
  'bullshit', 'cunt', 'cunts', 'fuck', 'fucked', 'fucker', 'fuckers', 'fucking', 'fucks',
  'motherfucker', 'motherfuckers', 'motherfucking', 'shit', 'shits', 'shitting', 'shitty',
]);

export function containsProfanity(text: string): boolean {
  const normalized = text.normalize('NFKC').replace(/\p{Cf}/gu, '').toLowerCase();
  const words = normalized.match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.some((word) => blockedWords.has(word));
}
