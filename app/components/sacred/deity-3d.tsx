/**
 * A deity standing in 3D (S22): the subject of a real sculpture or painting, cut out and stacked in
 * depth over a turning halo. It sways slowly by itself, turns under a drag or the arrow keys, and
 * can be paused. The face is never warped: only whole layers move.
 */
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '~/lib/fx';
import type { SacredArt } from '~/lib/wonders-schema';
import { ArtCredit } from './art';

const LAYERS = [0, 1, 2, 3, 4, 5];
const PETALS = [0, 1, 2, 3, 4, 5, 6, 7];
const src = (file: string, suffix = '') => `/assets/photos/sacred/${file}${suffix}.webp`;

export function Deity3D({ art, loop }: { art: SacredArt; loop?: string }) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [whole, setWhole] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const yaw = useRef(0);
  const turn = (deg: number) => {
    yaw.current = Math.max(-38, Math.min(38, deg));
    stage.current?.style.setProperty('--yaw', `${yaw.current}deg`);
  };
  // Off screen, nothing moves.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      el.dataset.away = String(!e?.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const cut = src(art.file, '-cut');
  const still = paused || reduced;
  return (
    <figure className="d3" data-testid="hero-art">
      {whole ? (
        <img
          src={src(art.file)}
          width={art.w}
          height={art.h}
          alt={art.alt}
          className="art-img d3-whole"
        />
      ) : (
        <div
          ref={stage}
          className="d3-stage"
          data-still={still}
          role="slider"
          tabIndex={0}
          aria-label={`Turn: ${art.alt}`}
          aria-valuemin={-38}
          aria-valuemax={38}
          aria-valuenow={Math.round(yaw.current)}
          aria-valuetext="Use the left and right arrow keys to turn"
          onKeyDown={(e) => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            turn(yaw.current + (e.key === 'ArrowLeft' ? -6 : 6));
          }}
          onPointerDown={(e) => {
            drag.current = e.clientX - yaw.current * 4;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current !== null) turn((e.clientX - drag.current) / 4);
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          <span className="d3-rays" aria-hidden />
          <span className="d3-disc" aria-hidden />
          <span className="d3-floor" aria-hidden />
          <span className="d3-sway">
            {art.cut ? (
              LAYERS.map((i) => (
                <img
                  key={i}
                  src={cut}
                  alt={i === LAYERS.length - 1 ? art.alt : ''}
                  aria-hidden={i === LAYERS.length - 1 ? undefined : true}
                  draggable={false}
                  fetchPriority="high"
                  className="d3-layer"
                  data-front={i === LAYERS.length - 1 || undefined}
                  style={{ '--z': i } as React.CSSProperties}
                />
              ))
            ) : (
              <span
                className="d3-panel"
                style={
                  {
                    aspectRatio: `${art.w} / ${art.h}`,
                    ...(art.w > art.h * 0.8 ? { width: '100%' } : { height: '100%' }),
                  } as React.CSSProperties
                }
              >
                {LAYERS.slice(0, 5).map((i) => (
                  <span
                    key={i}
                    className="d3-slab"
                    aria-hidden
                    style={{ '--z': i } as React.CSSProperties}
                  />
                ))}
                <img
                  src={src(art.file)}
                  width={art.w}
                  height={art.h}
                  alt={art.alt}
                  draggable={false}
                  fetchPriority="high"
                  data-front
                  className="d3-canvas"
                />
              </span>
            )}
            {art.cut && (
              <span
                className="d3-sheen"
                aria-hidden
                style={{ maskImage: `url(${cut})`, WebkitMaskImage: `url(${cut})` }}
              />
            )}
          </span>
          {PETALS.map((i) => (
            <span
              key={i}
              className="d3-petal"
              aria-hidden
              style={{ '--i': i } as React.CSSProperties}
            />
          ))}
        </div>
      )}
      <div className="d3-tools">
        {!whole && !reduced && (
          <button type="button" className="d3-btn" onClick={() => setPaused((v) => !v)}>
            {paused ? 'Play' : 'Pause'}
          </button>
        )}
        <button
          type="button"
          className="d3-btn"
          aria-pressed={whole}
          onClick={() => setWhole((v) => !v)}
        >
          {whole ? 'Show in 3D' : 'Whole artwork'}
        </button>
        {loop && (
          <a className="d3-btn" href={loop} download>
            Save GIF
          </a>
        )}
      </div>
      <figcaption>
        <ArtCredit art={art} />
      </figcaption>
    </figure>
  );
}
