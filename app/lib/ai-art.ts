import manifest from './ai-art.json';

/** AI illustrations made locally with FLUX.2-klein (ruling S23: always labelled on the page). */
export type AiKind = 'fighters' | 'themes';

const HAS: Record<AiKind, Set<string>> = {
  fighters: new Set(manifest.fighters),
  themes: new Set(manifest.themes),
};

export function hasAiArt(kind: AiKind, slug: string): boolean {
  return HAS[kind].has(slug);
}

export function aiSrc(kind: AiKind, slug: string): string {
  return `/assets/ai/${kind}/${slug}.webp`;
}

export function aiSrcSet(kind: AiKind, slug: string): string {
  const full = kind === 'fighters' ? 864 : 1344;
  return `/assets/ai/${kind}/${slug}-520.webp 520w, /assets/ai/${kind}/${slug}.webp ${full}w`;
}
