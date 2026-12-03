import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SacredArtFile } from '~/lib/wonders-schema';

const art = SacredArtFile.parse(JSON.parse(readFileSync('content/sacred-art.json', 'utf8')));
const roster = JSON.parse(readFileSync('content/sacred/roster.json', 'utf8')) as {
  slug: string;
  tradition: string;
}[];

describe('sacred art (S20)', () => {
  it('is only ever shown for Hindu figures', () => {
    for (const slug of Object.keys(art))
      expect(roster.find((r) => r.slug === slug)?.tradition, slug).toBe('hindu');
  });
  it('has both sizes on disk, a free licence and a Commons page for every image', () => {
    for (const a of Object.values(art).flat()) {
      expect(existsSync(`public/assets/photos/sacred/${a.file}.webp`), a.file).toBe(true);
      expect(existsSync(`public/assets/photos/sacred/${a.file}-360.webp`), a.file).toBe(true);
      expect(a.license).toMatch(/^(Public domain|CC|FAL|GODL|No restrictions)/);
      expect(a.sourcePage).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
    }
  });
  it('never uses one work twice', () => {
    const pages = Object.values(art)
      .flat()
      .map((a) => a.sourcePage);
    expect(new Set(pages).size).toBe(pages.length);
  });
});
