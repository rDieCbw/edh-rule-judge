import type { Domain, ToolDescriptor } from '../../shared';

/** Explicit allowlist — model cannot invent or execute tools outside this set. */
export const ALLOWED_TOOL_NAMES = [
  'search_cards',
  'get_card',
  'get_card_rulings',
  'get_card_by_name',
  'search_combos',
  'get_combo',
  'find_combos_for_cards',
  'get_rules_document',
  'get_rule_by_id',
  'search_local_rules',
  'lookup_glossary',
  'get_catalog',
] as const;

export type AllowedToolName = (typeof ALLOWED_TOOL_NAMES)[number];

export const ALLOWED_TOOL_NAME_SET: ReadonlySet<string> = new Set(
  ALLOWED_TOOL_NAMES,
);

export function isAllowedToolName(name: string): boolean {
  return ALLOWED_TOOL_NAME_SET.has(name);
}

const REMOTE_DOMAINS: Record<string, Domain[]> = {
  search_cards: ['judge'],
  get_card: ['judge'],
  get_card_rulings: ['judge'],
  get_card_by_name: ['judge'],
  search_combos: ['judge'],
  get_combo: ['judge'],
  find_combos_for_cards: ['judge'],
  get_rules_document: ['judge'],
  get_rule_by_id: ['judge'],
  lookup_glossary: ['judge'],
  get_catalog: ['judge'],
};

export function domainsForRemoteTool(name: string): Domain[] {
  return REMOTE_DOMAINS[name] ?? ['judge'];
}

export const SEARCH_LOCAL_RULES_TOOL: ToolDescriptor = {
  name: 'search_local_rules',
  description:
    'Search the local Comprehensive Rules index in the browser (semantic + lexical). Use for rules questions. Optionally filter by rule_number (e.g. 104.3c) or section id.',
  domains: ['judge'],
  source: 'local',
  inputSchema: {
    type: 'object',
    additionalProperties: false,
    required: ['query'],
    properties: {
      query: {
        type: 'string',
        description: 'Natural-language rules question or keywords',
      },
      rule_number: {
        type: 'string',
        description: 'Optional official rule id such as 100.1a',
      },
      section: {
        type: 'string',
        description: 'Optional section/chapter id such as 104',
      },
    },
  },
};

/** Fallback remote schemas used when MCP omits inputSchema (still allowlisted). */
export const REMOTE_TOOL_FALLBACK_SCHEMAS: Record<string, object> = {
  search_cards: {
    type: 'object',
    additionalProperties: false,
    required: ['query'],
    properties: {
      query: { type: 'string' },
      page: { type: 'integer' },
    },
  },
  get_card: {
    type: 'object',
    additionalProperties: false,
    required: ['card_id'],
    properties: { card_id: { type: 'string' } },
  },
  get_card_rulings: {
    type: 'object',
    additionalProperties: false,
    required: ['card_id'],
    properties: { card_id: { type: 'string' } },
  },
  get_card_by_name: {
    type: 'object',
    additionalProperties: false,
    properties: {
      exact: { type: 'string' },
      fuzzy: { type: 'string' },
      set_code: { type: 'string' },
    },
  },
  search_combos: {
    type: 'object',
    additionalProperties: false,
    properties: {
      q: { type: 'string' },
      limit: { type: 'integer' },
      offset: { type: 'integer' },
    },
  },
  get_combo: {
    type: 'object',
    additionalProperties: false,
    required: ['variant_id'],
    properties: { variant_id: { type: 'string' } },
  },
  find_combos_for_cards: {
    type: 'object',
    additionalProperties: false,
    required: ['main'],
    properties: {
      main: {
        type: 'array',
        items: {
          type: 'object',
          required: ['card'],
          properties: {
            card: { type: 'string' },
            quantity: { type: 'integer' },
          },
        },
      },
      commanders: {
        type: 'array',
        items: {
          type: 'object',
          required: ['card'],
          properties: {
            card: { type: 'string' },
            quantity: { type: 'integer' },
          },
        },
      },
      q: { type: 'string' },
      limit: { type: 'integer' },
      offset: { type: 'integer' },
    },
  },
  get_rules_document: {
    type: 'object',
    additionalProperties: false,
    properties: {},
  },
  get_rule_by_id: {
    type: 'object',
    additionalProperties: false,
    required: ['rule_id'],
    properties: { rule_id: { type: 'string' } },
  },
  lookup_glossary: {
    type: 'object',
    additionalProperties: false,
    required: ['term'],
    properties: {
      term: { type: 'string' },
      language: { type: 'string' },
    },
  },
  get_catalog: {
    type: 'object',
    additionalProperties: false,
    required: ['name'],
    properties: {
      name: {
        type: 'string',
        description:
          'Scryfall catalog id, e.g. keyword-abilities, keyword-actions, creature-types',
      },
    },
  },
};
