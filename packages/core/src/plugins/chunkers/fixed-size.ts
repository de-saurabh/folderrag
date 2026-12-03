import { defineChunker, setting } from '../../registry';

// Dummy plugin for M0: proves the registry, the wiki check and the settings schema work.
// The real chunkers arrive in M2.
export default defineChunker({
  id: 'fixed-size',
  label: 'Fixed size',
  wiki: {
    summary: 'Cuts the text every N characters, ignoring sentence or paragraph boundaries.',
    analogy: 'Slicing a loaf of bread into equal slices, whatever is inside.',
    bestFor: 'logs and uniform text',
    tradeoffs: 'Can cut a sentence in half, which hurts retrieval quality.',
  },
  settings: {
    size: setting.range({
      label: 'Chunk size (characters)',
      min: 100, max: 4000, step: 100, default: 1000,
      wiki: {
        summary: 'How many characters go in each chunk.',
        analogy: 'The size of each slice of bread.',
        effect: 'Bigger: more context per chunk but vaguer matches. Smaller: sharper matches but less context.',
        default: '1000',
        whenToChange: 'Lower it if answers feel off-topic, raise it if answers lack context.',
      },
    }),
  },
  async chunk(doc, settings) {
    const size = settings.size as number;
    const out = [];
    for (let i = 0; i * size < doc.text.length; i++) {
      out.push({ text: doc.text.slice(i * size, (i + 1) * size), index: i });
    }
    return out;
  },
});
