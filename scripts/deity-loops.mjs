// Renders a 20-frame 3D loop per deity with a cut-out lead: <file>-loop.webp (page) and <file>.gif (download).
// Usage: node scripts/deity-loops.mjs <work dir> <gif binary> [slug]   Needs Chrome and img2webp.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const [work, gif, only] = process.argv.slice(2);
const OUT = 'public/assets/photos/sacred';
const N = 20;
const art = JSON.parse(readFileSync('content/sacred-art.json', 'utf8'));
const deity = new Set(
  JSON.parse(readFileSync('content/sacred/roster.json', 'utf8'))
    .filter(
      (r) =>
        r.tradition === 'hindu' &&
        ['trimurti', 'devi', 'deva', 'avatar', 'divine-being'].includes(r.group),
    )
    .map((r) => r.slug),
);
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 240, height: 300 } });
let total = 0;
for (const [slug, [lead]] of Object.entries(art)) {
  if (!deity.has(slug) || (only && slug !== only)) continue;
  const src = `file://${path.resolve(OUT, `${lead.file}${lead.cut ? '-cut' : '-520'}.webp`)}`;
  const layers = [0, 1, 2, 3, 4, 5]
    .map(
      (z) =>
        `<img src="${src}" style="transform:translateZ(${z * 3 - 15}px);${z < 5 ? (lead.cut ? 'filter:brightness(.45) saturate(.8)' : 'filter:brightness(.6) sepia(1)') : ''}">`,
    )
    .join('');
  const html = `${work}/loop.html`;
  writeFileSync(
    html,
    `<style>body{margin:0;width:240px;height:300px;overflow:hidden;perspective:700px;background:radial-gradient(circle at 50% 42%,#f3dcae,#fffaf0 74%)}
#r{position:absolute;inset:-30%;background:repeating-conic-gradient(#e6bd6a55 0 6deg,transparent 6deg 18deg);mask-image:radial-gradient(circle,#000 18%,transparent 60%)}
#d{position:absolute;left:24px;top:36px;width:190px;height:190px;border-radius:50%;border:2px solid #d8a94a;background:radial-gradient(#f0c97288,transparent 68%)}
#f{position:absolute;left:50px;right:50px;bottom:10px;height:18px;background:radial-gradient(closest-side,#0006,transparent)}
#s{position:absolute;inset:14px 16px 20px;transform-style:preserve-3d}#s img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}</style>
<div id=r></div><div id=d></div><div id=f></div><div id=s>${layers}</div>`,
  );
  await page.goto(`file://${html}`);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  lead.loop = true;
  const frames = [];
  for (let k = 0; k < N; k++) {
    await page.evaluate((t) => {
      document.getElementById('s').style.transform =
        `rotateY(${17 * Math.sin(t * 2 * Math.PI)}deg) translateY(${-2 * Math.sin(t * 2 * Math.PI)}px)`;
      document.getElementById('r').style.transform = `rotate(${t * 18}deg)`;
    }, k / N);
    const f = `${work}/fr/${k}.png`;
    await page.screenshot({ path: f });
    frames.push(f);
  }
  execFileSync(
    'img2webp',
    [
      '-loop',
      '0',
      '-lossy',
      '-q',
      '62',
      '-d',
      '130',
      ...frames,
      '-o',
      `${OUT}/${lead.file}-loop.webp`,
    ],
    { stdio: 'ignore' },
  );
  execFileSync(gif, [`${OUT}/${lead.file}.gif`, '0.13', ...frames]);
  total +=
    statSync(`${OUT}/${lead.file}-loop.webp`).size + statSync(`${OUT}/${lead.file}.gif`).size;
}
for (let k = 0; k < N; k++) rmSync(`${work}/fr/${k}.png`, { force: true });
if (!only) writeFileSync('content/sacred-art.json', `${JSON.stringify(art, null, 2)}\n`);
console.log((total / 1e6).toFixed(1), 'MB');
await browser.close();
