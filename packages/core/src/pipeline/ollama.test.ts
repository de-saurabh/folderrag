import { describe, expect, it } from 'vitest';
import { checkOllama } from './ollama';

const reply = (body: unknown, status = 200) =>
  (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;

describe('checkOllama', () => {
  it('explains how to fix an unreachable server', async () => {
    const down = (async () => { throw new Error('ECONNREFUSED'); }) as typeof fetch;
    const s = await checkOllama('http://x', down);
    expect(s.running).toBe(false);
    if (!s.running) expect(s.fix).toMatch(/ollama/i);
  });

  it('lists missing default models with pull commands', async () => {
    const s = await checkOllama('http://x', reply({ models: [{ name: 'nomic-embed-text:latest' }] }));
    expect(s.running && s.missing).toEqual(['llama3.1:8b']);
    if (s.running) expect(s.fix).toBe('ollama pull llama3.1:8b');
  });

  it('is happy when everything is installed', async () => {
    const s = await checkOllama('http://x', reply({ models: [{ name: 'llama3.1:8b' }, { name: 'nomic-embed-text:latest' }] }));
    expect(s.running && s.missing).toEqual([]);
  });
});
