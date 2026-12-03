import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { diffFiles, hashFile, walkFolder } from './ingest';

let root: string;
const write = async (rel: string, content = 'x') => {
  const abs = path.join(root, rel);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, content);
  return abs;
};
const paths = async (o: Partial<Parameters<typeof walkFolder>[0]> = {}) =>
  (await walkFolder({ root, ...o })).map((f) => f.path);

beforeEach(async () => {
  root = await fs.mkdtemp(path.join(os.tmpdir(), 'folderrag-'));
});

describe('walkFolder', () => {
  it('lists files recursively, relative, sorted, with size and mtime', async () => {
    await write('b.md', 'hello');
    await write('docs/a.txt');
    const files = await walkFolder({ root });
    expect(files.map((f) => f.path)).toEqual(['b.md', 'docs/a.txt']);
    expect(files[0].size).toBe(5);
    expect(files[0].mtimeMs).toBeGreaterThan(0);
  });

  it('always skips .git and node_modules', async () => {
    await write('a.md');
    await write('.git/config');
    await write('node_modules/x/index.js');
    expect(await paths()).toEqual(['a.md']);
  });

  it('applies exclude globs to files and whole folders', async () => {
    await write('a.md');
    await write('b.log');
    await write('build/out.js');
    expect(await paths({ exclude: ['**/*.log', 'build/**'] })).toEqual(['a.md']);
  });

  it('applies include globs', async () => {
    await write('a.md');
    await write('b.txt');
    expect(await paths({ include: ['**/*.md'] })).toEqual(['a.md']);
  });

  it('respects .gitignore when asked, and only then', async () => {
    await write('.gitignore', 'secret.txt\ndist/\n');
    await write('secret.txt');
    await write('dist/x.js');
    await write('keep.md');
    expect(await paths({ respectGitignore: true })).toEqual(['.gitignore', 'keep.md']);
    expect(await paths()).toContain('secret.txt');
  });

  it('skips files over the size limit', async () => {
    await write('small.txt', 'abc');
    await write('big.txt', 'a'.repeat(100));
    expect(await paths({ maxFileSizeBytes: 10 })).toEqual(['small.txt']);
  });
});

describe('hashFile', () => {
  it('is a 64-char sha-256 hex digest of the content', async () => {
    const a = await write('a.txt', 'hello');
    expect(await hashFile(a)).toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824');
  });

  it('depends on content, not on file name', async () => {
    const a = await write('a.txt', 'same');
    const b = await write('b.txt', 'same');
    const c = await write('c.txt', 'different');
    expect(await hashFile(a)).toBe(await hashFile(b));
    expect(await hashFile(a)).not.toBe(await hashFile(c));
  });
});

describe('diffFiles', () => {
  it('sorts files into added / changed / unchanged / deleted', () => {
    const known = [
      { path: 'same.md', hash: '1' },
      { path: 'edited.md', hash: '2' },
      { path: 'gone.md', hash: '3' },
    ];
    const current = [
      { path: 'same.md', hash: '1' },
      { path: 'edited.md', hash: '2b' },
      { path: 'new.md', hash: '4' },
    ];
    expect(diffFiles(known, current)).toEqual({
      added: ['new.md'],
      changed: ['edited.md'],
      unchanged: ['same.md'],
      deleted: ['gone.md'],
    });
  });

  it('on a second identical run everything is unchanged', () => {
    const files = [{ path: 'a', hash: '1' }, { path: 'b', hash: '2' }];
    const d = diffFiles(files, files);
    expect(d.unchanged).toEqual(['a', 'b']);
    expect([...d.added, ...d.changed, ...d.deleted]).toEqual([]);
  });
});
