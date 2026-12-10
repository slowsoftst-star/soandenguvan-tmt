// Kiểm tra thể thơ lục bát: số tiếng, luật bằng trắc (tiếng 2-4-6-8), vần lưng và vần chân.

const TONE_MARKS = /[̣̀́̃̉]/g; // huyền, sắc, ngã, hỏi, nặng
const TRAC = /[̣́̃̉]/;

export const syllables = (line: string) =>
  line.split(/\s+/).map(w => w.replace(/[^\p{L}\p{N}]/gu, '')).filter(Boolean);

export const tone = (s: string): 'B' | 'T' => (TRAC.test(s.normalize('NFD')) ? 'T' : 'B');
const isHuyen = (s: string) => s.normalize('NFD').includes('̀');

export function rhymeOf(s: string) {
  const w = s.toLowerCase().normalize('NFD').replace(TONE_MARKS, '').normalize('NFC');
  if (w === 'gi') return 'i';
  return w.replace(/^(ngh|ng|gh|nh|ch|th|tr|ph|kh|qu|gi(?=[aăâeêoôơuưy])|[bcdđghklmnprstvx])/, '');
}

// Vần thông: bỏ âm đệm, gộp nguyên âm gần nhau (a/ă/â, o/ô/ơ, e/ê, u/ư, i/y; ươ ~ ơ, uô ~ ô, iê ~ ê)
const fold = (r: string) => r
  .replace(/ươ/g, 'ơ').replace(/uô/g, 'ô').replace(/[iy]ê/g, 'ê')
  .replace(/^o(?=[aăe])/, '').replace(/^u(?=[âêyơ])/, '')
  .replace(/[ăâ]/g, 'a').replace(/[ôơ]/g, 'o').replace(/ê/g, 'e').replace(/ư/g, 'u').replace(/y/g, 'i');

export type RhymeKind = 'chinh' | 'thong' | 'lech';
export function rhymeMatch(a: string, b: string): RhymeKind {
  const ra = rhymeOf(a), rb = rhymeOf(b);
  if (ra === rb) return 'chinh';
  if (fold(ra) === fold(rb)) return 'thong';
  // cùng âm cuối (vd. "trời" – "vài", "nhau" – "dâu") vẫn được coi là vần thông
  const end = (r: string) => (r.match(/(ng|nh|ch|[mnptc]|[iyuo])$/)?.[1] ?? '').replace('y', 'i').replace('o', 'u');
  const ea = end(ra), eb = end(rb);
  if (ea && ea === eb) return 'thong';
  // cùng nguyên âm, cùng là âm cuối mũi (vd. "nêm" – "lên" trong Truyện Kiều)
  const nasal = /^(m|n|ng|nh)$/;
  return nasal.test(ea) && nasal.test(eb) && fold(ra.slice(0, -ea.length)) === fold(rb.slice(0, -eb.length)) ? 'thong' : 'lech';
}

const RULES: Record<6 | 8, Record<number, 'B' | 'T'>> = { 6: { 2: 'B', 4: 'T', 6: 'B' }, 8: { 2: 'B', 4: 'T', 6: 'B', 8: 'B' } };
const TONE_NAME = { B: 'thanh bằng', T: 'thanh trắc' };

export function checkLucBat(text: string) {
  const lines = text.split('\n').filter(l => l.trim()).map((raw, i) => {
    const words = syllables(raw);
    const expect = (i % 2 === 0 ? 6 : 8) as 6 | 8;
    return { no: i + 1, words, count: words.length, expect };
  });
  const issues: string[] = [];
  const rhymes: { from: string; to: string; kind: RhymeKind }[] = [];
  const at = (l: (typeof lines)[number], k: number) => `Dòng ${l.no} tiếng ${k} "${l.words[k - 1]}"`;

  lines.forEach((l, i) => {
    if (l.count !== l.expect) issues.push(`Dòng ${l.no}: ${l.count} tiếng (câu ${l.expect === 6 ? 'lục' : 'bát'} cần ${l.expect}).`);
    for (const [k, want] of Object.entries(RULES[l.expect])) {
      const w = l.words[Number(k) - 1];
      if (w && tone(w) !== want) issues.push(`${at(l, Number(k))} theo luật là ${TONE_NAME[want]} (có thể là biến thể).`);
    }
    if (l.expect === 8 && l.words[5] && l.words[7] && tone(l.words[5]) === 'B' && tone(l.words[7]) === 'B' && isHuyen(l.words[5]) === isHuyen(l.words[7])) {
      issues.push(`Dòng ${l.no}: tiếng 6 "${l.words[5]}" và tiếng 8 "${l.words[7]}" cùng thanh ${isHuyen(l.words[5]) ? 'huyền' : 'ngang'}; nên một huyền, một ngang.`);
    }
    const next = lines[i + 1];
    if (!next) return;
    // lục → bát: tiếng 6 với tiếng 6; bát → lục: tiếng 8 với tiếng 6
    const k = l.expect === 6 ? 6 : 8;
    const a = l.words[k - 1], b = next.words[5];
    if (!a || !b) return;
    const kind = rhymeMatch(a, b);
    rhymes.push({ from: `${at(l, k)}`, to: `dòng ${next.no} tiếng 6 "${b}"`, kind });
    if (kind === 'lech') issues.push(`${at(l, k)} – dòng ${next.no} tiếng 6 "${b}": không hiệp vần.`);
  });
  return { lines, rhymes, issues };
}
