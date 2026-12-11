# Sacred India + Desi heroes — design (Batman run 2, 2026-11-13)

Owner ask (2026-11-13): add all Indian superheroes, and all figures of India's religions and mythology,
each with a card, a full profile and at least 20 interesting web-researched facts, every fact critiqued
for interest; selecting Indian religion turns the whole site calm, peaceful and spiritual, animation
heavy; mythology interactive and knowledge-based for kids; polls, quiz and other interactives;
re-audit every step to 8/10; commit and push.

Rulings below were decided by engineering under owner delegation (memory: delegated-decisions).

## Goals and measured "done"

| Target | Check |
|---|---|
| Sacred roster: 377 figures in 4 traditions (`content/sacred/roster.json`), every one has a profile | `validate-sacred.ts --strict`: each roster slug has a valid file |
| ≥ 20 facts per figure, each with a source and a critic interest score ≥ 7 | validator; `depth: compact` only per S5 |
| Desi heroes: every notable Indian superhero/villain with a Wikipedia-grade source, each with ≥ 20 facts | validator (`facts` on `indian` characters) |
| Every batch audited by a fresh critic, fixed, re-audited; batch score ≥ 8 | `reports/sacred-audit.md` |
| Sacred realm: whole site (header, footer, atmosphere, fonts, motion) turns calm on `/sacred/**` | e2e asserts `html[data-realm=sacred]` and tokens |
| Kids: card flip, fact deck, story walk, quiz, symbol match, avatar wheel, Gurus and Tirthankara paths | e2e + critic "kids" area ≥ 8 |
| Polls: server-stored, one vote per voter, never rank a faith or a deity | unit tests + poll validator |
| Reduced motion respected; AA contrast; 44 px targets; no horizontal scroll at 375 px | axe + e2e |

## Rulings

- **S1 Separate realm, separate schema.** Religious figures are `Figure` (`app/lib/sacred-schema.ts`), not
  `Character`. No power stats, versus, gossip spice, hero/villain kind, theme downloads, Fact Frenzy
  leaderboards. Route `/sacred`, label "Sacred India". UI copy says "figures" / "profiles"; the card is a
  "card".
- **S2 Traditions in scope:** the four faiths born in India — Hindu, Buddhist, Jain, Sikh. Figures of
  faiths that came from outside India are out of this section (not a judgement; a scope line).
- **S3 Attribution, never mockery.** Claims about the divine are attributed: "In the Valmiki Ramayana…",
  "Jains believe…", "Many Puranas say…". Versions that differ are named, not ranked. Never "myth = false".
  Sikh Gurus, Buddha's life and saints are history: dated facts with sources. Asuras and rakshasas get
  role "asura in the Ramayana", never "villain".
- **S4 No depictions.** No faces, figures or traced sacred emblems for any deity, Guru, Tirthankara or
  saint. Cards use generic animated motifs (`SACRED_SYMBOLS`: lotus, flame, wheel, lamp…). No Commons
  photos in this section. Sikh tradition in particular avoids portraits of the Gurus.
- **S5 Accuracy beats count.** Target ≥ 20 facts each. Where the sources genuinely hold fewer verifiable,
  interesting facts (some Tirthankaras, minor sages), the profile is `depth: "compact"` with ≥ 8 and is
  listed in the audit. Padding with weak or invented facts fails the critic.
- **S6 Interest gate.** Researchers write ~26 candidates; the critic scores each 1–10 for "would a
  curious 12-year-old say whoa?" and accuracy; facts < 7 or doubtful are cut or replaced.
- **S7 Polls never rank faiths or deities** ("who is the greatest god" is banned). Allowed: favourite
  story, which lesson matters most to you, which festival you celebrate, which figure to read next.
  Desi-hero polls may compare heroes (they are comics).
- **S8 Calm realm.** On `/sacred/**`: ivory/saffron/lotus/peacock palette, serif display face, slow
  eases (≥ 600 ms), floating diyas, petals, slow mandala, breathing light. Animation-heavy but calm:
  no shakes, flashes, comic bursts or loud sounds. `prefers-reduced-motion` stills everything.
- **S9 Desi heroes stay in the comics universe** (`indian`), Hybrid IP rule unchanged (facts only, no
  drawn figures). They gain `facts` (≥ 20) and a `/desi` hub; heroes from films/TV count.
- **S10 Kids.** Every figure has `kidSummary`, a 3–6 step `story` walk and `kid` facts. Interactives are
  knowledge-based (no scores that rank children publicly; local progress only).
- **S11 Process.** Research = Sonnet (`batman-researcher`), fact critic and re-audit = Opus
  (`batman-critic`), fixes = Sonnet, mechanical = Haiku, server/polls = Opus (`batman-core`), UI = Sonnet
  builders, final critic rounds = Opus, Alfred blind scoring. Waves commit and push separately so
  progress is never lost.
- **S12 Faith data never tied to accounts.** Sacred polls ("which festival do you celebrate") and sacred
  fact reactions are keyed by the guest cookie only, even for signed-in fans; no user id is stored.
  Reason: answers hint at a person's religion. Desi/comic polls keep fan identity.
- **S13 Soft-ban cleans votes.** A moderator soft-ban deletes the voter's account-linked poll votes and
  fact reactions (counts are computed from rows).
- **S14 (UI critic r1)** Trident motif removed (it is Shiva's emblem → S4); neutral motifs only.
  Faith-tally polls dropped: no poll may reveal or tally which faith or festival a person follows
  ("which tradition next", "which festival do you celebrate" → reworded to story/reading choices).
  A vote counts only with a voter cookie issued by an earlier GET; POST needs a same-origin Origin.
  Dashavatara: both common lists are named and accepted (Balarama-list and Buddha-list).
- **S16 (UI critic r3) Motifs.** S4 forbids faces/bodies and any traced sacred emblem (trishula, khanda,
  Om, Ik Onkar, dharma chakra, lanchhana). Everyday story objects (conch, flute, mace, bow) stay allowed
  as generic art. The ten Gurus, Guru Granth Sahib and all 24 Tirthankaras use neutral motifs only
  (lamp, book, lotus, moon, star, sun, mountain), because their emblems are the tradition's own.
  Guru Granth Sahib is an unnumbered closing card ("the eternal Guru"), not "11".
- **S17 Caching.** Pages that carry a poll or fact deck are `private, no-store` whenever the request has
  no voter cookie or the mint ceiling was hit (a cached cookie-less copy would make every new visitor
  fail "reload"). A flagged voter sees their own vote in their own view only.

## Owner update (2026-12-03): deity images and wonders

- **S20 Hindu images.** The owner asked for Hindu deity images, so S4 is relaxed for the Hindu
  tradition only. Sikh Gurus, Tirthankaras and Buddhist figures keep motifs. Images are traditional
  art (paintings, sculpture, prints, manuscripts) or photographs of places, from Wikimedia Commons,
  under a free licence, stored locally, credited on the page. Each one is looked at by eye: right
  figure, dignified, no nudity or gore on a kids' page, never used twice, no AI-made art, no logos.
  No good image → the motif stays. No cropping through a deity's head: hero shows the whole work.
- **S21 Wonders.** Astonishing things per Hindu deity (4–6) and per theme, each from a page that was
  opened. Surprise must be true: no "science proved it" claims, no miracle stated as fact.

Result 2026-12-03: 295 images for 220 of 260 Hindu figures (all 67 deities but Gayatri), 363 wonders
(67 deities + 10 themes). Four critics opened every source of the first 60 figure files and the themes;
scores before fixes: accuracy 6-7, astonishment 5, respect 7-8, kids 6-8. Fixes applied; not re-scored.

Re-score 2026-12-03 (two fresh rounds, all sources opened). Before the last fixes: accuracy 8, respect 8-9,
kids 7-8, astonishment 6.2-7.2 (mean about 6.8; target 8 not met). After that round 34 were cut and 34 reworded
or retitled; 291 remain (minimum 3 per figure), not scored again.

- **S22 Image rules (owner, 2026-12-04).** Copyright-free only: public domain (artist dead 70+ years or
  work before 1900/old anonymous, plus a public-domain/CC0 photograph) or museum CC0. No CC BY/BY-SA.
  Sharp: source at least 700 px on the short side, Laplacian variance ≥ 120 at 1200 px, no sharpening filter.
  Moving: a lead with a clean cut-out stands in 3D (`Deity3D`): whole layers turn, the face is never
  warped; pause button, arrow keys, still under reduced motion; "Whole artwork" shows the original.
  Every lead with a cut-out also has a GIF. Modern works, devotional prints after 1930, and AI art are out.

Result 2026-12-04: 295 → 162 images (103 figures), all public domain or CC0, every one re-audited (195 checked;
33 dropped, 42 alts and 15 credits fixed, 37 of 70 cut-outs rejected → stand as whole 3D panels). 53 deity GIFs.
14 deities have no image that meets S22 and keep the motif.
Follow-up 2026-12-04: 8 of those 14 now have images (18 new: Met, Cleveland, Mia, V&A, British Museum album c. 1820
via Commons): sati, venkateswara, vasuki, gandharvas, ashta-dikpalas, vahanas, ayyappan (Aiyanar/Sastha bronze, captioned
as such), vithoba. Fresh critic: licence 8, identity 8, sharpness 7, respect 8, cut-outs 6 → 2 cut-outs dropped, 8 alts and
1 credit fixed. Still on the motif: aditi, ushas, gayatri, navadurga, ashvins, dhanvantari (only candidates were too small,
CC BY-SA, gory (Kalaratri) or showed unclothed newborns (LACMA Ashvins)).

- **S23 AI illustrations (owner, 2026-12-11).** Owner commissioned original AI images (Gemini image models, own API key
  in gitignored `.env`). Prompts: `content/image-prompts.json`, built by `scripts/image-prompts.py`. Runner:
  `scripts/gen-images.mjs` (resumable; `gen-images-forever.sh` waits out billing stops); MCP tool `generate_image`
  (`.mcp.json`). Size 1K by owner choice (cost). Output `public/assets/ai/<group>/<slug>.webp`, PNG masters in gitignored `data/ai-masters/`.
  Who: Hindu figures (260) and our original fighters (30) get portraits. Marvel/DC/anime/other/Indian-comic characters
  (148) are owned by others, so they get an original theme scene with no character, costume or logo. Sikh, Jain and
  Buddhist figures stay image-free (S20). AI images are labelled "AI illustration" wherever shown and never replace or
  pose as the museum art from S22. Each image is checked by eye before it ships.
