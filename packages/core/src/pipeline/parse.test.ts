import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ParseError } from '../registry';
import { parseFile } from './parse';

const tmp = async (name: string, content: string | Buffer) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'folderrag-parse-'));
  const file = path.join(dir, name);
  await fs.writeFile(file, content);
  return file;
};

// A valid one-page PDF with no text at all, like a scan with an empty text layer.
const BLANK_PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n' +
    '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R/Size 4>>\n%%EOF',
);

describe('parseFile', () => {
  it('reads markdown as one page of text', async () => {
    const doc = await parseFile(await tmp('a.md', '# Hi\nthere'));
    expect(doc.pages).toEqual([{ text: '# Hi\nthere' }]);
  });

  it('rejects unsupported types with a fix', async () => {
    const err = await parseFile(await tmp('a.exe', 'x')).catch((e) => e);
    expect(err).toBeInstanceOf(ParseError);
    expect(err.fix).toBeTruthy();
  });

  it('fails a PDF without a text layer with an explanation', async () => {
    const err = await parseFile(await tmp('scan.pdf', BLANK_PDF)).catch((e) => e);
    expect(err).toBeInstanceOf(ParseError);
    expect(err.message).toMatch(/no text layer/i);
  });
});
