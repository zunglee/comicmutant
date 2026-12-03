// Validate content/sacred-wonders. Usage: pnpm tsx scripts/validate-wonders.ts [--strict] [substring]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { FigureWonders, TopicWonders, type Wonder } from '../app/lib/wonders-schema';

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const filter = args.find((a) => !a.startsWith('--')) ?? '';
let bad = 0;
const fail = (m: string) => {
  bad++;
  console.error(`✗ ${m}`);
};
const MOCK =
  /\b(fake|silly|just a myth|not real|made[- ]up|superstition|so-called|weird|bizarre)\b/i;
const RANK = /\b(greatest|best|strongest|most powerful) (god|goddess|deity|guru|religion|faith)\b/i;
const PROOF =
  /\b(scientifically proven|science has proved|proves that the (gods?|vedas)|NASA (confirmed|proved))\b/i;
const words = (t: string) => new Set(t.toLowerCase().match(/[a-z]{4,}/g) ?? []);
const jac = (a: Set<string>, b: Set<string>) => {
  const i = [...a].filter((w) => b.has(w)).length;
  return i / (a.size + b.size - i || 1);
};
type Row = { slug: string; tradition: string; group: string };
const roster = JSON.parse(readFileSync('content/sacred/roster.json', 'utf8')) as Row[];
const all: { at: string; w: Set<string> }[] = [];
const check = (at: string, list: Wonder[]) => {
  for (const x of list) {
    for (const [re, why] of [
      [MOCK, 'dismissive wording (S3)'],
      [RANK, 'ranks the divine (S7)'],
      [PROOF, 'pseudo-scientific claim (S20)'],
    ] as const)
      if (re.test(`${x.title} ${x.text}`)) fail(`${at}: ${why} in "${x.title}"`);
    const w = words(x.text);
    for (const o of all)
      if (jac(o.w, w) >= 0.55) fail(`${at}: "${x.title}" repeats one in ${o.at}`);
    all.push({ at, w });
  }
};
let n = 0;
const seen = new Set<string>();
for (const kind of ['figures', 'topics'] as const) {
  const dir = `content/sacred-wonders/${kind}`;
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter(
    (x) => x.endsWith('.json') && `${kind}/${x}`.includes(filter),
  )) {
    const at = path.join(dir, f);
    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(at, 'utf8'));
    } catch {
      fail(`${at}: not JSON`);
      continue;
    }
    const r = kind === 'figures' ? FigureWonders.safeParse(raw) : TopicWonders.safeParse(raw);
    if (!r.success) {
      fail(at);
      for (const i of r.error.issues) console.error(`   ${i.path.join('.')}: ${i.message}`);
      continue;
    }
    n++;
    const id = 'slug' in r.data ? r.data.slug : r.data.id;
    if (`${id}.json` !== f) fail(`${at}: id ${id} ≠ file name`);
    if (kind === 'figures') {
      seen.add(id);
      if (!roster.some((x) => x.slug === id)) fail(`${at}: ${id} is not on the roster`);
    }
    check(at, r.data.wonders);
  }
}
const DEITY = ['trimurti', 'devi', 'deva', 'avatar', 'divine-being'];
if (strict && !filter)
  for (const r of roster)
    if (r.tradition === 'hindu' && DEITY.includes(r.group) && !seen.has(r.slug))
      fail(`missing wonders: ${r.slug}`);
console.log(`${n} wonder files, ${all.length} wonders, ${bad} problem(s)`);
process.exit(bad ? 1 : 0);
