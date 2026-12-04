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
      expect(existsSync(`public/assets/photos/sacred/${a.file}-520.webp`), a.file).toBe(true);
      if (a.cut) expect(existsSync(`public/assets/photos/sacred/${a.file}-cut.webp`)).toBe(true);
      // Sharp: never smaller than a 2x phone hero.
      expect(Math.max(a.w, a.h), a.file).toBeGreaterThanOrEqual(900);
      expect(a.license).toMatch(/^(Public domain|CC0)$/);
      expect(a.sourcePage).toMatch(
        /^https:\/\/(commons\.wikimedia\.org|(www\.)?clevelandart\.org|www\.metmuseum\.org|collections\.vam\.ac\.uk)\//,
      );
    }
  });
  it('never uses one work twice', () => {
    const pages = Object.values(art)
      .flat()
      .map((a) => a.sourcePage);
    expect(new Set(pages).size).toBe(pages.length);
  });
});
