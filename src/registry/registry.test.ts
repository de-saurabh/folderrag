import { describe, expect, it } from 'vitest';
import { checkWiki, chunkerSettingsSchema, getChunker } from './lookup';

describe('registry', () => {
  it('every setting and option has complete wiki text', () => {
    expect(checkWiki()).toEqual([]);
  });

  it('derives a Zod schema with defaults and bounds from a plugin', () => {
    const schema = chunkerSettingsSchema('fixed-size');
    expect(schema.parse({})).toEqual({ size: 1000 });
    expect(() => schema.parse({ size: 5 })).toThrow();
  });

  it('fails loudly for an unknown plugin', () => {
    expect(() => getChunker('nope')).toThrow(/Available: fixed-size/);
  });
});
