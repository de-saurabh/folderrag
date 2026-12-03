import type { AnySetting } from './setting';
import type { OptionWiki } from './wiki';

export type Doc = { path: string; text: string; page?: number };
export type Chunk = { text: string; index: number; heading?: string };

export type ChunkerDef = {
  kind: 'chunker';
  id: string;
  label: string;
  wiki: OptionWiki;
  settings: Record<string, AnySetting>;
  chunk(doc: Doc, settings: Record<string, unknown>, ctx: object): Promise<Chunk[]>;
};

export const defineChunker = (def: Omit<ChunkerDef, 'kind'>): ChunkerDef => ({ kind: 'chunker', ...def });
