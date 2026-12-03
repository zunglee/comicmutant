/** Credited traditional art of Hindu figures (S20): card thumb, whole-work hero, zoomable gallery. */
import { useRef, useState } from 'react';
import type { SacredArt } from '~/lib/wonders-schema';

const src = (file: string) => `/assets/photos/sacred/${file}.webp`;
const small = (file: string) => `/assets/photos/sacred/${file}-360.webp`;

/** Decorative: the card's name sits right under it. */
export function ArtThumb({
  art,
  priority = false,
}: {
  art: { file: string; wide: boolean };
  priority?: boolean;
}) {
  return (
    <img
      src={small(art.file)}
      alt=""
      width={160}
      height={160}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className="art-thumb"
      data-wide={art.wide || undefined}
    />
  );
}

export function ArtCredit({ art }: { art: SacredArt }) {
  return (
    <span className="art-credit">
      {art.artist}
      {art.date ? `, ${art.date}` : ''}.{' '}
      <a href={art.sourcePage} target="_blank" rel="noreferrer noopener">
        Wikimedia Commons<span className="sr-only"> page for {art.alt}</span>
      </a>
      , {art.license}
    </span>
  );
}

/** The whole work, never cropped, inside a slow halo of light. */
export function HeroArt({ art }: { art: SacredArt }) {
  return (
    <figure className="art-hero" data-testid="hero-art">
      <span className="art-halo" aria-hidden />
      <img
        src={src(art.file)}
        srcSet={`${small(art.file)} 360w, ${src(art.file)} 720w`}
        sizes="(min-width: 640px) 320px, 72vw"
        width={art.w}
        height={art.h}
        alt={art.alt}
        fetchPriority="high"
        className="art-img"
      />
      <figcaption>
        <ArtCredit art={art} />
      </figcaption>
    </figure>
  );
}

export function ArtGallery({ items }: { items: SacredArt[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<SacredArt | null>(null);
  return (
    <>
      <ul className="art-grid">
        {items.map((a, i) => (
          <li key={a.file}>
            <figure>
              <button
                type="button"
                className="art-open"
                style={{ '--i': i } as React.CSSProperties}
                onClick={() => {
                  setOpen(a);
                  dialog.current?.showModal();
                }}
              >
                <img
                  src={small(a.file)}
                  width={a.w}
                  height={a.h}
                  alt={a.alt}
                  loading="lazy"
                  decoding="async"
                  className="art-img"
                />
                <span className="sr-only">. Open larger</span>
              </button>
              <figcaption>
                <ArtCredit art={a} />
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className="art-dialog" aria-label={open?.alt ?? 'Artwork'}>
        {open && (
          <>
            <img src={src(open.file)} width={open.w} height={open.h} alt={open.alt} />
            <p>{open.alt}</p>
            <ArtCredit art={open} />
          </>
        )}
        <form method="dialog">
          <button type="submit" className="btn">
            Close
          </button>
        </form>
      </dialog>
    </>
  );
}
