import { extractText, getDocumentProxy } from 'unpdf';
import { defineParser, ParseError } from '../../registry';

export default defineParser({
  id: 'unpdf',
  label: 'PDF (unpdf)',
  extensions: ['.pdf'],
  wiki: {
    summary: 'Extracts the text layer of a PDF, one entry per page so citations can name the page.',
    bestFor: 'text-based PDFs: papers, manuals, exported documents',
    tradeoffs: 'Scanned PDFs have no text layer and fail with a clear message; layout such as tables is flattened.',
  },
  settings: {},
  async parse(bytes) {
    const pdf = await getDocumentProxy(new Uint8Array(bytes));
    const { text } = await extractText(pdf, { mergePages: false });
    const pages = text.map((t, i) => ({ text: t, page: i + 1 }));
    if (pages.every((p) => p.text.trim() === '')) {
      throw new ParseError(
        'This PDF has no text layer (it is probably a scan).',
        'Run OCR on it first (e.g. `ocrmypdf in.pdf out.pdf`). Built-in OCR is planned for a later milestone.',
      );
    }
    return { pages };
  },
});
