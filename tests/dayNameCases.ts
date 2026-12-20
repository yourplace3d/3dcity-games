/**
 * Names for the day's board as someone might type or send them, and what is left of each. The game's
 * `cleanDayName` (tests/dayRun.test.ts) and the server's `day_name()` (tools/day-run-sql-test.mjs, in a scratch
 * PostgreSQL) are both held to this one list, so that the two cannot drift apart unseen.
 */

/** what was sent, and the name it becomes; '' for no name */
export const NAME_CASES: ReadonlyArray<readonly [raw: string, name: string]> = [
  // as typed
  ['Ada', 'Ada'],
  ['Zoë_99', 'Zoë_99'],
  ['J.-P. Sartre', 'J.-P. Sartre'],
  ['São Paulo', 'São Paulo'],
  ['İstanbul', 'İstanbul'],
  ['Łódź', 'Łódź'],
  ['ß', 'ß'],
  ['7', '7'],
  // spaces of every kind are one space, and none at either end
  ['  Ada   Lovelace  ', 'Ada Lovelace'],
  ['Ada\tL\n\nB\r', 'Ada L B'],
  ['Ada\u00a0\u3000L', 'Ada L'],
  ['Ada\u2028Lovelace\u2029', 'Ada Lovelace'],
  ['Ada\u0085B\u1680C\u2003\u2003D\u202fE\u205fF', 'Ada B C D E F'],
  ['ａ\u3000ｂ', 'ａ ｂ'],
  // letters of other scripts, with the marks they are written with
  ['Ада Лавлейс', 'Ада Лавлейс'],
  ['Ωmega', 'Ωmega'],
  ['علي', 'علي'],
  ['עברית', 'עברית'],
  ['山田 太郎', '山田 太郎'],
  ['김민준', '김민준'],
  ['दिव्या', 'दिव्या'],
  ['ไทย', 'ไทย'],
  ['ქართული', 'ქართული'],
  ['Հայերեն', 'Հայերեն'],
  ['አማርኛ', 'አማርኛ'],
  ['A\u0301da', 'A\u0301da'],
  ['１２３ＡＢＣ', '１２３ＡＢＣ'],
  // a character outside the first 65,536 is one character
  ['𠮷野家', '𠮷野家'],
  // nothing a page could read as markup, an address or a command
  ['<img src=x onerror=alert(1)>', 'img srcx onerror'],
  ['<script>alert(1)</script>', 'scriptalert1scri'],
  ['a&amp;b', 'aampb'],
  ['"quoted"', 'quoted'],
  ['O\'Neil', 'ONeil'],
  ['Ada/../etc', 'Ada..etc'],
  ['%3Cb%3E', '3Cb3E'],
  ['Ada\\n', 'Adan'],
  ['@Ada#1!', 'Ada1'],
  ['Ada; drop table day_times;--', 'Ada drop table d'],
  ['×÷', ''],
  // nothing nobody sees: joiners, marks that turn the line round, fillers, the signs of an emoji
  ['\u200bAda\u200d', 'Ada'],
  ['Ad\u202ea', 'Ada'],
  ['Ada\u2066B\u2069', 'AdaB'],
  ['Ada\u00adB', 'AdaB'],
  ['Ada\u034fB', 'AdaB'],
  ['Ada\u061cB', 'AdaB'],
  ['Ada\u115fB\u1160C', 'AdaBC'],
  ['Ada\u17b4B\u17b5C', 'AdaBC'],
  ['Ada\u180eB', 'AdaB'],
  ['Ada\u2060B', 'AdaB'],
  ['Ada\u3164B', 'AdaB'],
  ['Ada\ufe0fB', 'AdaB'],
  ['Ada\ufeffB', 'AdaB'],
  ['Ada\uffa0B', 'AdaB'],
  ['Ada\u{e0041}B', 'AdaB'],
  ['😀 Ada 😀', 'Ada'],
  ['👩‍👩‍👧', ''],
  // a name has a letter or a digit in it
  ['', ''],
  ['   ', ''],
  ['...', ''],
  ['-_-', ''],
  ['. .', ''],
  ['.a', '.a'],
  ['- 7', '- 7'],
  // 16 characters at the most, and it does not end on a space
  ['x'.repeat(40), 'x'.repeat(16)],
  ['Müller-Lüdenscheidt', 'Müller-Lüdensche'],
  ['a b c d e f g h i j', 'a b c d e f g h'],
  ['abcdefghijklmno pq', 'abcdefghijklmno'],
  ['abcdefghijklmnop q', 'abcdefghijklmnop'],
  ['山'.repeat(20), '山'.repeat(16)],
  ['𠮷'.repeat(20), '𠮷'.repeat(16)],
  // only the first 64 characters are read
  [' '.repeat(70) + 'Ada', ''],
  ['!'.repeat(60) + 'Ada Lovelace', 'Ada'],
  ['!'.repeat(63) + 'Ada', 'A'],
  ['😀'.repeat(63) + 'ab', 'a'],
];

/** The same for what a browser can hold and a database's text cannot: U+0000, and half of a pair. The game's rule only. */
export const NAME_CASES_HERE: ReadonlyArray<readonly [raw: string, name: string]> = [
  ['A\u0000da', 'Ada'],
  ['A\ud800da', 'Ada'],
  ['\udc00\ud800', ''],
];

/**
 * Names made by chance, each a list of code points: letters, spaces of every kind, the three signs, the edges of
 * every stretch that is kept (`keeps`), characters nobody sees, and any character at all. None holds U+0000 or
 * half of a pair, so each can be handed to PostgreSQL. The same list every time.
 */
export function chanceNames(count: number, keeps: ReadonlyArray<readonly [number, number]>, spaces: readonly number[]): number[][] {
  let seed = 11;
  const rnd = (): number => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick = (a: readonly number[]): number => a[Math.floor(rnd() * a.length)];
  const edges = keeps.flatMap(([a, b]) => [a - 1, a, b, b + 1]);
  const odd = [0x22, 0x26, 0x27, 0x2f, 0x3c, 0x3e, 0x5c, 0xad, 0x34f, 0x61c, 0x200b, 0x200d, 0x202e, 0x2060, 0xfe0f, 0xfeff, 0x1f600, 0xe0041, 0x10ffff];
  const one = (): number => {
    const r = rnd();
    const c =
      r < 0.3 ? 0x61 + Math.floor(rnd() * 26)
      : r < 0.45 ? pick(spaces)
      : r < 0.55 ? pick([0x2d, 0x2e, 0x5f])
      : r < 0.7 ? 0x20 + Math.floor(rnd() * 95)
      : r < 0.8 ? pick(edges)
      : r < 0.87 ? pick(odd)
      : r < 0.95 ? 1 + Math.floor(rnd() * 0xffff)
      : 0x10000 + Math.floor(rnd() * 0x30000);
    return c >= 0xd800 && c <= 0xdfff ? 0x41 : Math.max(1, c);
  };
  return Array.from({ length: count }, () => Array.from({ length: Math.floor(rnd() ** 2 * 80) }, one));
}
