// Writes app/lib/ai-art.json: which fighters and comic themes have an AI illustration on disk.
// Run after gen-images.mjs so the site only links images that exist.
import { readdirSync, writeFileSync } from 'node:fs';

const list = (dir) =>
  readdirSync(`public/assets/ai/${dir}`)
    .filter((f) => f.endsWith('.webp') && !f.endsWith('-520.webp'))
    .map((f) => f.slice(0, -5))
    .sort();

const out = { fighters: list('fighters'), themes: list('themes'), heroes: list('heroes') };
writeFileSync('app/lib/ai-art.json', `${JSON.stringify(out, null, 2)}\n`);
console.log(
  `ai-art.json: ${out.fighters.length} fighters, ${out.themes.length} themes, ${out.heroes.length} heroes`,
);
