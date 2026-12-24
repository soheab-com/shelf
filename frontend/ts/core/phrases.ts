/** Turns the start of a description into whole ones, with the languages and libraries the catalog has. */
export interface Words {
  /** The most used first. */
  languages: string[];
  names: string[];
}

const NEEDS = ['music bot', 'moderation bot', 'bot with a dashboard', 'economy bot', 'large bot', 'self-hosted bot', 'game bot', 'logging bot'];
const PARTS = ['slash commands', 'voice playback', 'buttons and menus', 'good documentation', 'sharding', 'a command handler', 'webhooks',
  'TypeScript types', 'automod', 'OAuth2 login', 'embeds', 'plugins', 'dependency injection', 'audio filters', 'a REST client'];
/** What an empty box suggests. Two lines on a phone, so at most 75 characters. */
export const EXAMPLES = [
  'A Python library for a music bot that can play audio in voice channels',
  'A TypeScript framework with slash commands, buttons and menus',
  'Moderation tools with automod for a large community',
  'A Rust library with sharding for a bot in thousands of servers',
  'Something with a web dashboard and OAuth2 login',
  'A Go library to send messages through webhooks',
  'An economy or leveling add-on for discord.js',
  'A Java library to record and play audio in voice channels',
  'A command handler for discord.js with TypeScript types',
  'Pagination with buttons and embeds for discord.py',
  'A C# library with slash commands and dependency injection',
  'A Lavalink client in Python with audio filters',
];
const MOST = 4;
const THINGS = /(?:library|libraries|framework|wrapper|bot|tool|handler|add-on)$/i;

const same = (one: string, other: string): boolean => one.toLowerCase() === other.toLowerCase();
const has = (text: string, phrase: string): boolean =>
  ` ${text.toLowerCase().replace(/[,.!?]/g, ' ')} `.includes(` ${phrase.toLowerCase()} `);

/** What the ranking gives extra meaning, from CONCEPTS in shelf/catalog/intent_search.py. */
const CONCEPTS = ('music audio voice sound songs playback slash command commands interaction interactions moderate moderation moderator docs '
  + 'documentation documented guides tutorials javascript js node nodejs typescript ts python py dotnet csharp c# rust dashboard frontend web '
  + 'buttons menus sharding webhooks types automod oauth2 login embeds plugins filters rest gateway economy logging games').split(' ');

/** Where the words are that Shelf looks for, as [start, end]. */
export function detect(text: string, { languages, names }: Words): [number, number][] {
  const phrases = [...new Set([...languages, ...names, ...PARTS.map(part => part.replace(/^a /, '')), ...CONCEPTS].map(each => each.toLowerCase()))]
    .filter(each => each.length > 1)
    .sort((one, other) => other.length - one.length)
    .map(each => each.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!phrases.length) return [];
  const found = text.matchAll(new RegExp(`(?<![\\w.#+])(?:${phrases.join('|')})(?![\\w#+]|\\.\\w)`, 'gi'));
  return [...found].map(match => [match.index, match.index + match[0].length]);
}

/** What can come after `text`, which ends with a whole word. */
function next(text: string, words: Words): string[] {
  const language = words.languages.find(each => has(text, each));
  const needs = NEEDS.filter(need => !has(text, need)), parts = PARTS.filter(part => !has(text, part));
  const [top = 'Python', second = 'TypeScript'] = words.languages;
  if (/\bfor an?$/i.test(text)) return needs;
  if (/\bfor$/i.test(text)) return needs.map(need => `${/^[aeiou]/.test(need) ? 'an' : 'a'} ${need}`);
  if (/\b(?:with|and|has|supports)$/i.test(text)) return parts;
  if (/\b(?:in|using)$/i.test(text)) return words.languages;
  if (/\b(?:like|extends)$/i.test(text)) return words.names;
  if (language && text.toLowerCase().endsWith(language.toLowerCase()) && !/\b(?:in|using)\s\S+$/i.test(text)) {
    return ['library for a music bot', 'library with slash commands', 'framework for a large bot', 'library with voice playback'];
  }
  if (/\ban?$/i.test(text)) return [`${top} library for a music bot`, `${second} library with slash commands`, 'music bot with audio filters'];
  const more = [.../\bwith\b/i.test(text) ? parts.map(part => `and ${part}`) : parts.map(part => `with ${part}`)];
  if (!language) more.unshift(`in ${top}`, `in ${second}`);
  if (THINGS.test(text) && !/\bfor\b/i.test(text) && !/bot$/i.test(text)) more.unshift('for a music bot', 'for a moderation bot');
  return more;
}

/** Whole descriptions that start with what was typed. */
export function complete(typed: string, words: Words): string[] {
  const text = typed.trimStart().replace(/\s+/g, ' ');
  if (!text) {
    const [top = 'Python', second = 'TypeScript'] = words.languages;
    return [`${top} library for a music bot`, `${second} library with slash commands`, 'moderation bot with a dashboard'];
  }
  const whole = text.trimEnd(), found: string[] = [];
  const add = (description: string): void => {
    if (description.length <= 300 && !same(description, whole) && !found.some(each => same(each, description))) found.push(description);
  };
  if (whole === text && !/^an?$/i.test(whole)) {
    // Finish the word that is being typed. "slash com" can be one phrase, so the longest ending is tried first.
    const parts = whole.split(' ');
    const phrases = [...words.languages, ...NEEDS, ...PARTS, ...words.names];
    for (let count = Math.min(3, parts.length); count > 0 && found.length < MOST; count--) {
      const ending = parts.slice(-count).join(' '), before = parts.slice(0, -count).join(' ');
      for (const phrase of phrases) {
        if (found.length >= MOST) break;
        if (!phrase.toLowerCase().startsWith(ending.toLowerCase())) continue;
        const start = before ? `${before} ${phrase}` : phrase;
        // One word on its own becomes a sentence right away.
        if (before) add(start);
        else if (words.names.includes(phrase) && !words.languages.includes(phrase)) add(`add-on for ${phrase}`);
        else for (const ending of next(phrase, words).slice(0, same(phrase, whole) ? MOST : 2)) add(`${phrase} ${ending}`);
      }
    }
    if (found.length || !/^(?:a|an|the|for|with|and|in|like|library|framework|bot|wrapper|tool)$/i.test(parts.at(-1)!)) return found.slice(0, MOST);
  }
  for (const ending of next(whole, words)) {
    if (found.length >= MOST) break;
    add(`${whole} ${ending}`);
  }
  return found;
}
