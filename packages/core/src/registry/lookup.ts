import { plugins } from '../plugins/index.generated';
import { settingsToZod, type AnySetting } from './setting';
import { optionWikiSchema, settingWikiSchema } from './wiki';


export const registry = {
  chunker: plugins.filter((p) => p.kind === 'chunker'),
  parser: plugins.filter((p) => p.kind === 'parser'),
};

/** The parser that handles this file name, or undefined if the type is unsupported. */
export function getParserFor(fileName: string) {
  const ext = fileName.slice(fileName.lastIndexOf('.')).toLowerCase();
  return registry.parser.find((p) => p.extensions.includes(ext));
}

export function getChunker(id: string) {
  const p = registry.chunker.find((c) => c.id === id);
  if (!p) throw new Error(`Unknown chunker "${id}". Available: ${registry.chunker.map((c) => c.id).join(', ')}`);
  return p;
}

/** Zod schema for one chunker's settings, derived from its definition. */
export const chunkerSettingsSchema = (id: string) => settingsToZod(getChunker(id).settings);

/** Returns a list of human-readable problems; empty means every setting and option is documented. */
export function checkWiki(): string[] {
  const problems: string[] = [];
  const checkSettings = (owner: string, settings: Record<string, AnySetting>) => {
    for (const [key, s] of Object.entries(settings)) {
      const r = settingWikiSchema.safeParse(s.wiki);
      if (!r.success) problems.push(`${owner}.${key}: wiki missing ${r.error.issues.map((i) => i.path.join('.')).join(', ')}`);
    }
  };
  for (const p of plugins) {
    const r = optionWikiSchema.safeParse(p.wiki);
    if (!r.success) problems.push(`${p.kind}/${p.id}: wiki missing ${r.error.issues.map((i) => i.path.join('.')).join(', ')}`);
    checkSettings(`${p.kind}/${p.id}`, p.settings);
  }
  return problems;
}
