import fs from 'node:fs/promises';
import { getParserFor } from '../registry/lookup';
import { ParseError, type ParsedDoc } from '../registry';

/** Read + parse one file. Throws ParseError (with a `fix`) for anything the user can act on. */
export async function parseFile(filePath: string): Promise<ParsedDoc> {
  const parser = getParserFor(filePath);
  if (!parser) {
    throw new ParseError(`Unsupported file type: ${filePath}`, 'Exclude this file type in the folder settings.');
  }
  return parser.parse(await fs.readFile(filePath));
}
