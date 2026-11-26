import type { Domain } from '../../shared';

/** Source priority for rules judging (highest first). */
export const SOURCE_PRIORITY = [
  'comprehensive_rules',
  'oracle_text',
  'rulings',
  'commander_spellbook',
] as const;

export type SourceKind = (typeof SOURCE_PRIORITY)[number];

const RULES_TOOLS = [
  'search_local_rules',
  'get_rule_by_id',
  'get_card_by_name',
  'get_card',
  'get_card_rulings',
] as const;

const COMBO_EXTRA_TOOLS = [
  'search_combos',
  'get_combo',
  'find_combos_for_cards',
] as const;

export type SourcePlan = {
  domain: Domain;
  toolAllowlist: string[];
  corpusId: 'comprehensive_rules' | null;
  includeSpellbook: boolean;
};

/**
 * Dynamic tool allowlist by intent. Spellbook is never mixed into pure rules.
 */
export function planSources(domain: Domain): SourcePlan {
  if (domain === 'combo') {
    return {
      domain: 'combo',
      toolAllowlist: [...RULES_TOOLS, ...COMBO_EXTRA_TOOLS],
      corpusId: 'comprehensive_rules',
      includeSpellbook: true,
    };
  }

  if (domain === 'rules' || domain === 'deckbuilding' || domain === 'synergy') {
    return {
      domain: 'rules',
      toolAllowlist: [...RULES_TOOLS],
      corpusId: 'comprehensive_rules',
      includeSpellbook: false,
    };
  }

  return {
    domain,
    toolAllowlist: [],
    corpusId: null,
    includeSpellbook: false,
  };
}

export function isComboQuestion(message: string): boolean {
  return /\b(combo|combos|loop|infinite|spellbook|find.?my.?combos|cEDH line)\b/i.test(
    message,
  );
}
