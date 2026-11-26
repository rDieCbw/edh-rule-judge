import type { CardPreviewData } from '../models/chat-ui.models';

const CARD_TOOLS = new Set([
  'get_card',
  'get_card_by_name',
  'get_card_rulings',
  'search_cards',
]);

export function isCardTool(name: string): boolean {
  return (
    CARD_TOOLS.has(name) ||
    name.startsWith('get_card') ||
    name === 'search_cards'
  );
}

export function cardsFromToolResult(
  toolName: string,
  result: unknown,
): CardPreviewData[] {
  if (!isCardTool(toolName) || result == null) {
    return [];
  }

  if (Array.isArray(result)) {
    return result
      .map((item) => normalizeCard(item))
      .filter((c): c is CardPreviewData => c != null);
  }

  if (typeof result === 'object') {
    const obj = result as Record<string, unknown>;
    if (Array.isArray(obj['data'])) {
      return obj['data']
        .map((item) => normalizeCard(item))
        .filter((c): c is CardPreviewData => c != null);
    }
    if (Array.isArray(obj['cards'])) {
      return obj['cards']
        .map((item) => normalizeCard(item))
        .filter((c): c is CardPreviewData => c != null);
    }
    const single = normalizeCard(obj);
    return single ? [single] : [];
  }

  return [];
}

function normalizeCard(raw: unknown): CardPreviewData | null {
  if (raw == null || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const name =
    stringField(obj, 'name') ??
    stringField(obj, 'card_name') ??
    stringField(obj, 'cardName');
  if (!name) {
    return null;
  }
  return {
    id: stringField(obj, 'id') ?? stringField(obj, 'scryfall_id'),
    name,
    manaCost:
      stringField(obj, 'mana_cost') ??
      stringField(obj, 'manaCost') ??
      undefined,
    typeLine:
      stringField(obj, 'type_line') ??
      stringField(obj, 'typeLine') ??
      undefined,
    oracleText:
      stringField(obj, 'oracle_text') ??
      stringField(obj, 'oracleText') ??
      undefined,
  };
}

function stringField(
  obj: Record<string, unknown>,
  key: string,
): string | undefined {
  const value = obj[key];
  return typeof value === 'string' && value.trim() ? value : undefined;
}

export function scryfallImageUrl(cardId: string): string {
  return `https://api.scryfall.com/cards/${encodeURIComponent(cardId)}?format=image&version=normal`;
}
