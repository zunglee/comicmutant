/** Credited traditional art of Hindu figures (S20): card thumb, whole-work hero, zoomable gallery. */
import { useRef, useState } from 'react';
import { useReducedMotion } from '~/lib/fx';
import type { SacredArt } from '~/lib/wonders-schema';

const src = (file: string) => `/assets/photos/sacred/${file}.webp`;
const small = (file: string) => `/assets/photos/sacred/${file}-520.webp`;

/** Decorative: the card's name sits right under it. */
export function ArtThumb({
  art,
  priority = false,
}: {
  art: { file: string; wide: boolean; cut?: boolean; loop?: boolean };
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
        {/commons\.wikimedia/.test(art.sourcePage) ? 'Wikimedia Commons' : 'Open access'}
        <span className="sr-only"> page for {art.alt}</span>
      </a>
      , {art.license}
    </span>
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

/** Moving portraits: nothing plays until the visitor presses Play, and one button stops them all. */
export function MovingDeities({
  items,
}: {
  items: { slug: string; name: string; file: string; cut?: boolean }[];
}) {
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(false);
  return (
    <div>
      <button
        type="button"
        className="btn btn-c3 mb-5"
        aria-pressed={play}
        onClick={() => setPlay((v) => !v)}
      >
        {play ? 'Pause all' : reduced ? 'Play anyway' : 'Play all'}
      </button>
      <ul className="mov-grid">
        {items.map((d) => (
          <li key={d.slug}>
            <a href={`/sacred/f/${d.slug}`} className="mov">
              <img
                src={`/assets/photos/sacred/${d.file}${play ? '-loop' : d.cut ? '-cut' : '-520'}.webp`}
                alt=""
                width={240}
                height={300}
                loading="lazy"
                decoding="async"
              />
              <span className="sc-name">{d.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
