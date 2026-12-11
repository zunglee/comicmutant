// Gemini ("Nano Banana") image generation, shared by the batch runner and the MCP server (ruling S23).
// The key is read from GEMINI_API_KEY or the gitignored .env; it is never logged or written anywhere else.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const DEFAULT_MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-3-pro-image';

export function apiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  const env = path.join(ROOT, '.env');
  const m = existsSync(env) && readFileSync(env, 'utf8').match(/^GEMINI_API_KEY=(.+)$/m);
  if (!m) throw new Error('GEMINI_API_KEY missing: add it to .env');
  return m[1].trim();
}

export class BillingError extends Error {}

/** One image. Returns { png: Buffer, mime, text } or throws (BillingError on 402, Error with .retry on 429/5xx). */
export async function generate(
  prompt,
  { model = DEFAULT_MODEL, aspect = '3:4', size = '2K' } = {},
) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: { aspectRatio: aspect, imageSize: size },
        },
      }),
      signal: AbortSignal.timeout(300_000),
    },
  );
  const body = await res.json().catch(() => ({}));
  if (res.status === 402)
    throw new BillingError(body.error?.message || 'billing: credits depleted');
  if (!res.ok) {
    const e = new Error(`${res.status} ${body.error?.message || res.statusText}`);
    e.retry = res.status === 429 || res.status >= 500;
    throw e;
  }
  const parts = body.candidates?.[0]?.content?.parts || [];
  const img = parts.find((p) => p.inlineData);
  if (!img) {
    const why =
      body.candidates?.[0]?.finishReason || body.promptFeedback?.blockReason || 'no image';
    throw new Error(`no image (${why})`);
  }
  return {
    png: Buffer.from(img.inlineData.data, 'base64'),
    mime: img.inlineData.mimeType,
    text: parts.find((p) => p.text)?.text,
  };
}

/** Master PNG goes to data/ai-masters (gitignored); the site gets <out>.webp (full size) and <out>-520.webp. */
export function save(out, png) {
  const abs = path.resolve(ROOT, out);
  const master = path.resolve(
    ROOT,
    'data/ai-masters',
    `${path.relative('public/assets/ai', out)}.png`,
  );
  for (const f of [abs, master]) mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(master, png);
  execFileSync('cwebp', ['-quiet', '-q', '86', '-metadata', 'none', master, '-o', `${abs}.webp`]);
  execFileSync('cwebp', [
    '-quiet',
    '-q',
    '80',
    '-metadata',
    'none',
    '-resize',
    '520',
    '0',
    master,
    '-o',
    `${abs}-520.webp`,
  ]);
  return `${abs}.webp`;
}

// Free local engine: FLUX.2-klein-4B (Apache 2.0) via mflux on Apple Silicon. Install: uv tool install mflux.
export const LOCAL_MODEL = 'Runpod/FLUX.2-klein-4B-mflux-4bit';
const LOCAL_SIZES = {
  '3:4': [864, 1152],
  '16:9': [1344, 768],
  '1:1': [1024, 1024],
  '4:3': [1152, 864],
};

/** One image on this Mac, no API key, no cost. Returns { png }. About 45 s on an M1 Pro. */
export async function generateLocal(prompt, { aspect = '3:4', seed = 7, steps = 4 } = {}) {
  const { mkdtempSync, rmSync } = await import('node:fs');
  const os = await import('node:os');
  const dir = mkdtempSync(path.join(os.tmpdir(), 'flux-'));
  const [w, h] = LOCAL_SIZES[aspect] || LOCAL_SIZES['3:4'];
  try {
    writeFileSync(path.join(dir, 'p.txt'), prompt);
    const bin = path.join(os.homedir(), '.local/bin/mflux-generate-flux2');
    execFileSync(
      bin,
      [
        '--model',
        LOCAL_MODEL,
        '--base-model',
        'flux2-klein-4b',
        '--prompt-file',
        path.join(dir, 'p.txt'),
        '--width',
        String(w),
        '--height',
        String(h),
        '--steps',
        String(steps),
        '--seed',
        String(seed),
        '--output',
        path.join(dir, 'out.png'),
      ],
      { stdio: 'ignore', timeout: 900_000 },
    );
    return { png: readFileSync(path.join(dir, 'out.png')) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
