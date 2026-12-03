import type { AnySetting } from './setting';
import type { OptionWiki } from './wiki';

export type ParsedPage = { text: string; page?: number };
export type ParsedDoc = { pages: ParsedPage[] };

/** A parse failure the user can act on. `fix` says how. */
export class ParseError extends Error {
  constructor(message: string, readonly fix?: string) {
    super(message);
    this.name = 'ParseError';
  }
}

export type ParserDef = {
  kind: 'parser';
  id: string;
  label: string;
  /** Lowercase, with the dot: ['.md', '.txt'] */
  extensions: string[];
  wiki: OptionWiki;
  settings: Record<string, AnySetting>;
  parse(bytes: Uint8Array): Promise<ParsedDoc>;
};

export const defineParser = (def: Omit<ParserDef, 'kind'>): ParserDef => ({ kind: 'parser', ...def });
