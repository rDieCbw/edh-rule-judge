import { validateToolArgs } from './validate-tool-args';

describe('validateToolArgs', () => {
  const schema = {
    type: 'object',
    additionalProperties: false,
    required: ['query'],
    properties: {
      query: { type: 'string' },
      page: { type: 'integer' },
    },
  };

  it('accepts valid args', () => {
    const result = validateToolArgs(schema, { query: 't:creature', page: 1 });
    expect(result.ok).toBe(true);
  });

  it('rejects missing required fields', () => {
    const result = validateToolArgs(schema, { page: 1 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('query');
    }
  });

  it('rejects wrong types and extra properties', () => {
    expect(validateToolArgs(schema, { query: 12 }).ok).toBe(false);
    expect(
      validateToolArgs(schema, { query: 'ok', hack: true }).ok,
    ).toBe(false);
  });
});
