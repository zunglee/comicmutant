// Batch-generate every prompt in content/image-prompts.json, non-stop and resumable (ruling S23).
// Usage: node scripts/gen-images.mjs [--engine flux|gemini] [--only sacred|fighters|theme] [--limit N] [--size 1K|2K|4K (default 1K)] [--model id]
//        [--redo id,id] [--jobs 2]
// Skips images that already exist. Retries 429/5xx with back-off. Stops cleanly when credits run out (HTTP 402).
// Progress: reports/ai-images/log.jsonl (one line per attempt, no secrets).
import { appendFileSync, existsSync, mkdirSync, readFileSync, statfsSync } from 'node:fs';
import path from 'node:path';
import {
  BillingError,
  DEFAULT_MODEL,
  generate,
  generateLocal,
  LOCAL_MODEL,
  ROOT,
  save,
} from './gemini-image.mjs';

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const only = arg('only');
const limit = Number(arg('limit', 1e9));
const size = arg('size', '1K');
// Engine: 'flux' (free, on this Mac, default) or 'gemini' (paid API credit).
const engine = arg('engine', 'flux');
const model = engine === 'flux' ? LOCAL_MODEL : arg('model', DEFAULT_MODEL);
const jobs = Number(arg('jobs', engine === 'flux' ? 1 : 2));
const redo = new Set((arg('redo', '') || '').split(',').filter(Boolean));
const LOG = path.join(ROOT, 'reports/ai-images/log.jsonl');
mkdirSync(path.dirname(LOG), { recursive: true });

const all = JSON.parse(readFileSync(path.join(ROOT, 'content/image-prompts.json'), 'utf8'));
const todo = all
  .filter((p) => !only || p.group.startsWith(only))
  .filter((p) => redo.has(p.id) || !existsSync(path.join(ROOT, `${p.out}.webp`)))
  .slice(0, limit);
console.log(
  `${todo.length} to generate (${all.length} prompts, ${engine}: ${model}${engine === 'gemini' ? `, ${size}` : ''})`,
);

let done = 0;
let failed = 0;
let stop = false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (o) =>
  appendFileSync(LOG, `${JSON.stringify({ at: new Date().toISOString(), engine, model, ...o })}\n`);

// Stop before the disk fills: each image needs about 2 MB, macOS needs headroom.
const freeGB = () => {
  const s = statfsSync(ROOT);
  return (s.bavail * s.bsize) / 1e9;
};

async function one(p) {
  if (freeGB() < 3) {
    stop = true;
    console.error(
      `✗ disk: only ${freeGB().toFixed(1)} GB free; stopping. Free space and run again; it resumes.`,
    );
    return;
  }
  for (let attempt = 1; attempt <= 6 && !stop; attempt++) {
    const t = Date.now();
    try {
      const r =
        engine === 'flux'
          ? await generateLocal(p.prompt, { aspect: p.aspect })
          : await generate(p.prompt, { model, aspect: p.aspect, size });
      const file = save(p.out, r.png);
      done++;
      log({
        id: p.id,
        ok: true,
        ms: Date.now() - t,
        bytes: r.png.length,
        file: path.relative(ROOT, file),
      });
      console.log(`✓ ${done}/${todo.length} ${p.id}`);
      return;
    } catch (e) {
      if (e instanceof BillingError) {
        stop = true;
        log({ id: p.id, ok: false, billing: true, error: e.message });
        console.error(
          `✗ billing: ${e.message}\n  Add credit at https://ai.studio/projects, then run this again; it resumes.`,
        );
        return;
      }
      log({ id: p.id, ok: false, attempt, error: e.message });
      if (!e.retry || attempt === 6) {
        failed++;
        console.error(`✗ ${p.id}: ${e.message}`);
        return;
      }
      await sleep(Math.min(120_000, 5_000 * 2 ** attempt));
    }
  }
}

const queue = [...todo];
await Promise.all(
  Array.from({ length: jobs }, async () => {
    while (queue.length && !stop) await one(queue.shift());
  }),
);
console.log(`done ${done}, failed ${failed}${stop ? ', stopped on billing' : ''}`);
process.exit(stop ? 2 : 0);
