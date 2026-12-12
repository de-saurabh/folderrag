export type FileEntry = {
  /** Relative to `root`, always with forward slashes: "notes/a.md" */
  path: string;
  size: number;
  mtimeMs: number;
};

export type WalkOptions = {
  root: string;
  /** Glob patterns; if given, only matching files are kept. Matched against the relative path. */
  include?: string[];
  /** Glob patterns; matching files (and whole directories) are skipped. */
  exclude?: string[];
  /** Honour a .gitignore found at `root`. */
  respectGitignore?: boolean;
  /** Files larger than this are skipped. */
  maxFileSizeBytes?: number;
};

/**
 * TODO(you): list every file under `opts.root` that should be indexed.
 *
 * Rules (the tests spell them out):
 *  - recurse into subfolders; return files only, sorted by path
 *  - ALWAYS skip `.git/` and `node_modules/`
 *  - apply include / exclude globs and .gitignore when asked
 *  - skip files over `maxFileSizeBytes`
 *
 * Hints: `fs.readdir(dir, { withFileTypes: true })`, `fs.stat`.
 * `picomatch` does globs (`picomatch(patterns)` returns a test function) and
 * `ignore` does .gitignore rules (`ignore().add(text).ignores(relPath)`).
 * Skipping an excluded *directory* early is faster than visiting its files.
 */
export async function walkFolder(opts: WalkOptions): Promise<FileEntry[]> {
  throw new Error('TODO(you): walkFolder');
}

/**
 * TODO(you): return the SHA-256 of the file's bytes as lowercase hex (64 chars).
 *
 * Hint: `node:crypto` `createHash`. For big files, stream it instead of reading it all
 * into memory (`fs.createReadStream` + `hash.update`). Try the simple version first.
 */
export async function hashFile(absolutePath: string): Promise<string> {
  throw new Error('TODO(you): hashFile');
}

export type HashedFile = { path: string; hash: string };

export type Changes = {
  added: string[];
  changed: string[];
  unchanged: string[];
  deleted: string[];
};

/**
 * TODO(you): compare what the database remembers (`known`) with what is on disk now (`current`).
 *
 *  - added:     path only in `current`
 *  - changed:   path in both, hash differs
 *  - unchanged: path in both, same hash   <- these are skipped, that's the whole point
 *  - deleted:   path only in `known`
 *
 * Each list holds paths, sorted. Hint: a Map from path to hash makes this a few lines.
 */
export function diffFiles(known: HashedFile[], current: HashedFile[]): Changes {
  const knownHashes = new Map(known.map((f) => [f.path, f.hash]));
  const currentPaths = new Set(current.map((f) => f.path));

  const changes: Changes = { added: [], changed: [], unchanged: [], deleted: [] };

  for (const file of current) {
    const oldHash = knownHashes.get(file.path);
    if (oldHash === undefined) changes.added.push(file.path);
    else if (oldHash === file.hash) changes.unchanged.push(file.path);
    else changes.changed.push(file.path);
  }
  for (const file of known) {
    if (!currentPaths.has(file.path)) changes.deleted.push(file.path);
  }

  for (const list of Object.values(changes)) list.sort();
  return changes;
}
