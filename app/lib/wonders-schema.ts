/**
 * Astonishing things (reports/sacred-design.md S20). One JSON per figure in
 * content/sacred-wonders/figures/<slug>.json and one per theme in content/sacred-wonders/topics/<id>.json.
 */
import { z } from 'zod';

const https = z
  .string()
  .url()
  .refine((u) => u.startsWith('https://'), 'must be an https URL');

export const Wonder = z.object({
  /** The surprise in a few words. */
  title: z.string().min(6).max(70),
  /** What it is and why it surprises, in our own words; belief is attributed (S3). */
  text: z.string().min(90).max(480),
  /** A page the writer opened that supports every claim in `text`. */
  source: https,
});
export type Wonder = z.infer<typeof Wonder>;

export const FigureWonders = z.object({
  slug: z.string(),
  wonders: z.array(Wonder).min(3).max(6),
});
export type FigureWonders = z.infer<typeof FigureWonders>;

export const TopicWonders = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(4).max(50),
  intro: z.string().min(40).max(220),
  wonders: z.array(Wonder).min(6).max(10),
});
export type TopicWonders = z.infer<typeof TopicWonders>;

/** One artwork (content/sacred-art.json), from Wikimedia Commons under a free licence (S20). */
export const SacredArt = z.object({
  /** WebP base name under /assets/photos/sacred (a -520 variant sits beside it). */
  file: z.string().regex(/^[a-z0-9-]+$/),
  alt: z.string().min(8).max(220),
  artist: z.string().min(1).max(120),
  date: z.string().max(60).optional(),
  /** Copyright-free only (S22). */
  license: z.enum(['Public domain', 'CC0']),
  /** A `-cut` cut-out of the subject exists, so it can stand in 3D. */
  cut: z.boolean().optional(),
  /** A `-loop.webp` and a `.gif` exist (deity leads). */
  loop: z.boolean().optional(),
  sourcePage: https,
  w: z.number().int(),
  h: z.number().int(),
});
export type SacredArt = z.infer<typeof SacredArt>;
/** First entry is the portrait; the rest are the gallery. Hindu figures only. */
export const SacredArtFile = z.record(z.string(), z.array(SacredArt).min(1).max(5));
