/** Source priority for rules judging (highest first). */
export const SOURCE_PRIORITY = [
  'comprehensive_rules',
  'oracle_text',
  'rulings',
  'commander_spellbook',
] as const;

export type SourceKind = (typeof SOURCE_PRIORITY)[number];

/**
 * Intersect LLM-requested tools with the live registry inventory.
 * No domain→tools static map — selection is dynamic at classify time.
 */
export function intersectToolAllowlist(
  requested: string[],
  inventory: string[],
): string[] {
  const available = new Set(inventory);
  return requested.filter((name) => available.has(name));
}
