import manifest from './ai-art.json';

/** AI illustrations made locally with FLUX.2-klein (ruling S23: always labelled on the page). */
export type AiKind = 'fighters' | 'themes' | 'heroes';

const HAS: Record<AiKind, Set<string>> = {
  fighters: new Set(manifest.fighters),
  themes: new Set(manifest.themes),
  heroes: new Set(manifest.heroes),
};

export function hasAiArt(kind: AiKind, slug: string): boolean {
  return HAS[kind].has(slug);
}

export function aiSrc(kind: AiKind, slug: string): string {
  return `/assets/ai/${kind}/${slug}.webp`;
}

export function aiSrcSet(kind: AiKind, slug: string): string {
  const full = kind === 'themes' ? 1344 : 864;
  return `/assets/ai/${kind}/${slug}-520.webp 520w, /assets/ai/${kind}/${slug}.webp ${full}w`;
}
