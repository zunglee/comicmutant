/** Astonishing things: a row of lamps that open one by one. Plain <details>, so it works without JS. */
import type { Wonder } from '~/lib/wonders-schema';
import { SymbolArt } from './symbol-art';

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^(www|en)\./, '');
  } catch {
    return 'source';
  }
};

export function WonderList({ items, openFirst = true }: { items: Wonder[]; openFirst?: boolean }) {
  return (
    <ul className="won-list">
      {items.map((w, i) => (
        <li key={w.title}>
          <details className="won" open={openFirst && i === 0}>
            <summary>
              <span className="won-lamp" aria-hidden>
                <SymbolArt symbol="lamp" c1="var(--c1)" c2="var(--sacred-gold)" live={false} />
              </span>
              <span className="won-title">{w.title}</span>
            </summary>
            <div className="won-body">
              <p>{w.text}</p>
              <a href={w.source} target="_blank" rel="noreferrer noopener" className="won-src">
                Source: {host(w.source)}
                <span className="sr-only"> for {w.title}</span>
              </a>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
