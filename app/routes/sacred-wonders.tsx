/** Wonders of Hinduism: themes of astonishing, sourced things, a surprise button, and every deity. */
import { useState } from 'react';
import { Link } from 'react-router';
import { wonderFigures, wonderTopics } from '~/.server/sacred';
import { ArtThumb, MovingDeities } from '~/components/sacred/art';
import { SACRED_FONT_LINKS } from '~/components/sacred/fonts';
import { LotusBloom, Respect, Reveal, SectionTitle } from '~/components/sacred/sections';
import { SymbolArt } from '~/components/sacred/symbol-art';
import { WonderList } from '~/components/sacred/wonders';
import type { Route } from './+types/sacred-wonders';

export function loader() {
  return { topics: wonderTopics, figures: wonderFigures() };
}

export const links: Route.LinksFunction = () => SACRED_FONT_LINKS;

export const meta: Route.MetaFunction = () => [
  { title: 'Wonders of Hinduism: astonishing things with sources · Sacred India · ComicMutant' },
  {
    name: 'description',
    content:
      'Astonishing, sourced things about Hindu temples, time, sound, numbers, festivals and deities across Asia.',
  },
];

export default function SacredWonders({ loaderData: d }: Route.ComponentProps) {
  const pool = d.topics.flatMap((t) => t.wonders.map((w) => ({ ...w, topic: t.title })));
  const [pick, setPick] = useState<number | null>(null);
  const w = pick === null ? null : pool[pick];
  return (
    <div className="mx-auto max-w-6xl px-4 pb-8">
      <header className="flex flex-col items-center gap-4 pt-10 text-center sm:pt-14">
        <nav aria-label="Breadcrumb" className="text-sm">
          <Link to="/sacred" className="sacred-crumb">
            Sacred India
          </Link>
        </nav>
        <LotusBloom className="size-40 sm:size-52" />
        <h1 className="h-display sr-rise text-6xl sm:text-7xl">Wonders of Hinduism</h1>
        <p className="sr-rise max-w-xl text-lg text-muted">
          {pool.length} surprising things about temples, time, sound, numbers and daily life. Each
          one links to the page it came from.
        </p>
        <button
          type="button"
          className="btn btn-c3"
          onClick={() => {
            let n = Math.floor(Math.random() * pool.length);
            if (n === pick) n = (n + 1) % pool.length;
            setPick(n);
          }}
        >
          Surprise me
        </button>
        <div aria-live="polite" className="w-full max-w-2xl">
          {w && (
            <div key={pick} className="won-surprise sr-rise">
              <p className="kicker">{w.topic}</p>
              <p className="won-title">{w.title}</p>
              <p>{w.text}</p>
              <a href={w.source} target="_blank" rel="noreferrer noopener" className="won-src">
                Read the source<span className="sr-only"> for {w.title}</span>
              </a>
            </div>
          )}
        </div>
        <nav aria-label="Themes" className="flex flex-wrap justify-center gap-2">
          {d.topics.map((t) => (
            <a key={t.id} href={`#t-${t.id}`} className="sacred-chip hover:bg-card">
              {t.title}
            </a>
          ))}
          <a href="#deities" className="sacred-chip hover:bg-card">
            Deities
          </a>
        </nav>
      </header>
      <section id="moving" aria-labelledby="h-moving" className="mt-16">
        <Reveal>
          <SectionTitle id="h-moving" kicker="Real art, in motion" title="Moving deities">
            Sculptures and paintings from museums, turned slowly in 3D. Open one to turn it
            yourself.
          </SectionTitle>
        </Reveal>
        <MovingDeities
          items={d.figures.flatMap((f) =>
            f.art?.loop ? [{ slug: f.slug, name: f.name, file: f.art.file, cut: f.art.cut }] : [],
          )}
        />
      </section>
      {d.topics.map((t) => (
        <section key={t.id} id={`t-${t.id}`} aria-labelledby={`h-${t.id}`} className="mt-16">
          <Reveal>
            <SectionTitle id={`h-${t.id}`} kicker={`${t.wonders.length} wonders`} title={t.title}>
              {t.intro}
            </SectionTitle>
          </Reveal>
          <WonderList items={t.wonders} />
        </section>
      ))}
      <section id="deities" aria-labelledby="h-deities" className="mt-20">
        <Reveal>
          <SectionTitle
            id="h-deities"
            kicker={`${d.figures.length} figures`}
            title="Deity by deity"
          >
            One wonder from each. Open a profile for the rest.
          </SectionTitle>
        </Reveal>
        <ul className="won-deities">
          {d.figures.map((f) => (
            <li key={f.slug}>
              <Link to={`/sacred/f/${f.slug}#wonders`} className="won-deity">
                <span className="won-deity-art" aria-hidden>
                  {f.art ? (
                    <ArtThumb art={f.art} />
                  ) : (
                    <SymbolArt symbol="lotus" c1="var(--c1)" c2="var(--c2)" live={false} />
                  )}
                </span>
                <span>
                  <span className="sc-name">{f.name}</span>
                  <span className="won-deity-line">{f.title}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-16">
        <Respect images />
      </div>
    </div>
  );
}
