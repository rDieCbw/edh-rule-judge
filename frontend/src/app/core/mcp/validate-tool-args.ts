export type ToolArgValidation =
  | { ok: true; args: Record<string, unknown> }
  | { ok: false; error: string };

type JsonSchema = {
  type?: string | string[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  additionalProperties?: boolean;
  items?: JsonSchema;
};

/**
 * Minimal JSON Schema validator (type / required / properties / additionalProperties).
 * Rejects args that do not match — never executes unverified model output.
 */
export function validateToolArgs(
  schema: object,
  args: Record<string, unknown>,
): ToolArgValidation {
  try {
    validateNode(schema as JsonSchema, args, 'args');
    return { ok: true, args };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Invalid tool arguments.',
    };
  }
}

function validateNode(schema: JsonSchema, value: unknown, path: string): void {
  const types = normalizeTypes(schema.type);
  if (types.length > 0 && !types.some((t) => matchesType(t, value))) {
    throw new Error(`${path}: expected ${types.join('|')}`);
  }

  if (types.includes('object') || schema.properties || schema.required) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error(`${path}: expected object`);
    }
    const obj = value as Record<string, unknown>;
    for (const key of schema.required ?? []) {
      if (!(key in obj) || obj[key] === undefined) {
        throw new Error(`${path}: missing required property "${key}"`);
      }
    }
    const props = schema.properties ?? {};
    for (const [key, child] of Object.entries(props)) {
      if (key in obj && obj[key] !== undefined) {
        validateNode(child, obj[key], `${path}.${key}`);
      }
    }
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(obj)) {
        if (!(key in props)) {
          throw new Error(`${path}: unexpected property "${key}"`);
        }
      }
    }
  }

  if (types.includes('array') && schema.items) {
    if (!Array.isArray(value)) {
      throw new Error(`${path}: expected array`);
    }
    value.forEach((item, index) =>
      validateNode(schema.items!, item, `${path}[${index}]`),
    );
  }
}

function normalizeTypes(type: string | string[] | undefined): string[] {
  if (!type) {
    return [];
  }
  return Array.isArray(type) ? type : [type];
}

function matchesType(type: string, value: unknown): boolean {
  switch (type) {
    case 'object':
      return value !== null && typeof value === 'object' && !Array.isArray(value);
    case 'array':
      return Array.isArray(value);
    case 'string':
      return typeof value === 'string';
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'integer':
      return typeof value === 'number' && Number.isInteger(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'null':
      return value === null;
    default:
      return true;
  }
}
