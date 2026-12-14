import { type AiKind, aiSrc, aiSrcSet, hasAiArt } from '~/lib/ai-art';

/** Badge every AI image carries (ruling S23). */
export function AiBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`pointer-events-none absolute top-2 left-2 rounded-skin-s border-2 border-line bg-card px-1.5 py-0.5 font-head text-[0.65rem] text-card-fg uppercase tracking-wide ${className}`}
    >
      AI illustration
    </span>
  );
}

type Props = {
  kind: AiKind;
  slug: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  badge?: boolean;
};

/** An AI illustration with its label, or nothing when the image isn't made yet. */
export function AiArt({ kind, slug, alt, sizes, className = '', priority, badge = true }: Props) {
  if (!hasAiArt(kind, slug)) return null;
  const portrait = kind === 'fighters';
  return (
    <div className="relative">
      <img
        src={aiSrc(kind, slug)}
        srcSet={aiSrcSet(kind, slug)}
        sizes={sizes}
        alt={alt}
        width={portrait ? 864 : 1344}
        height={portrait ? 1152 : 768}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className={`block w-full object-cover ${portrait ? 'aspect-[3/4]' : 'aspect-[16/9]'} ${className}`}
      />
      {badge && <AiBadge />}
    </div>
  );
}
