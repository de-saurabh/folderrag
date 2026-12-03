import { z } from 'zod';
import type { SettingWiki } from './wiki';

type Base<T> = { label: string; default: T; wiki: SettingWiki };

export type RangeSetting = Base<number> & { kind: 'range'; min: number; max: number; step: number };
export type SelectSetting = Base<string> & { kind: 'select'; options: string[] };
export type ToggleSetting = Base<boolean> & { kind: 'toggle' };
export type AnySetting = RangeSetting | SelectSetting | ToggleSetting;

/** Builders for settings. The Zod schema is derived from them, never written by hand. */
export const setting = {
  range: (s: Omit<RangeSetting, 'kind'>): RangeSetting => ({ kind: 'range', ...s }),
  select: (s: Omit<SelectSetting, 'kind'>): SelectSetting => ({ kind: 'select', ...s }),
  toggle: (s: Omit<ToggleSetting, 'kind'>): ToggleSetting => ({ kind: 'toggle', ...s }),
};

export function settingToZod(s: AnySetting): z.ZodType {
  switch (s.kind) {
    case 'range':
      return z.number().min(s.min).max(s.max).default(s.default);
    case 'select':
      return z.enum(s.options as [string, ...string[]]).default(s.default);
    case 'toggle':
      return z.boolean().default(s.default);
  }
}

export function settingsToZod(settings: Record<string, AnySetting>) {
  return z.object(Object.fromEntries(Object.entries(settings).map(([k, s]) => [k, settingToZod(s)])));
}
