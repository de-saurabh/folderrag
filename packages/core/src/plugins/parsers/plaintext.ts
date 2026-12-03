import { defineParser } from '../../registry';

export default defineParser({
  id: 'plaintext',
  label: 'Plain text, Markdown and code',
  extensions: ['.txt', '.md', '.markdown', '.ts', '.tsx', '.js', '.jsx', '.json', '.py', '.go', '.rs', '.java', '.c', '.h', '.cpp', '.css', '.html', '.yml', '.yaml', '.toml', '.sh', '.csv'],
  wiki: {
    summary: 'Reads the file as UTF-8 text, exactly as written.',
    bestFor: 'notes, docs, READMEs and source code',
    analogy: 'Reading a page that is already in plain words.',
  },
  settings: {},
  async parse(bytes) {
    return { pages: [{ text: new TextDecoder('utf-8').decode(bytes) }] };
  },
});
