import mammoth from 'mammoth';
import { defineParser } from '../../registry';

export default defineParser({
  id: 'mammoth',
  label: 'Word (.docx)',
  extensions: ['.docx'],
  wiki: {
    summary: 'Extracts the text of a Word document, dropping styling.',
    bestFor: 'reports, contracts and notes written in Word',
    tradeoffs: 'No page numbers (Word pages are decided at print time); images are ignored.',
  },
  settings: {},
  async parse(bytes) {
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
    return { pages: [{ text: value }] };
  },
});
