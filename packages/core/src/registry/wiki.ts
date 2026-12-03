import { z } from 'zod';

/** Wiki text for a setting (a knob). */
export const settingWikiSchema = z.object({
  summary: z.string().min(1),
  analogy: z.string().min(1),
  effect: z.string().min(1),
  default: z.string().min(1),
  whenToChange: z.string().min(1),
});

/** Wiki text for an option inside a select (a plugin). */
export const optionWikiSchema = z.object({
  summary: z.string().min(1),
  bestFor: z.string().min(1),
  analogy: z.string().optional(),
  tradeoffs: z.string().optional(),
});

export type SettingWiki = z.infer<typeof settingWikiSchema>;
export type OptionWiki = z.infer<typeof optionWikiSchema>;
