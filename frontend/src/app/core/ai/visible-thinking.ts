/**
 * Progressive Answer Markdown reveal helpers (macrotask delays for UI paint).
 */

/** Target size for progressive Answer Markdown yields. */
export const ANSWER_REVEAL_CHUNK_CHARS = 32;

/** Macrotask delay between Answer chunks so the UI can paint each step. */
export const ANSWER_REVEAL_DELAY_MS = 24;

const STRUCTURED_HEADING_LINE =
  /^(\s*)##\s+(Verdict|Assumptions|Answer|Citations|Missing info|Limites da resposta|Response limits)\b(.*)$/gim;

/**
 * Flatten leaked structured headings from CoT so splitAssistantMessage
 * does not treat Thinking prose as the Answer section.
 */
export function stripStructuredAnswerHeadings(text: string): string {
  return (text ?? '').replace(
    STRUCTURED_HEADING_LINE,
    (_full, indent: string, title: string, rest: string) =>
      `${indent}${title}${rest}`,
  );
}

/** Macrotask pause so Angular can paint between Answer chunks. */
export function delayMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function pushWordChunks(
  chunks: string[],
  line: string,
  chunkChars: number,
): void {
  let offset = 0;
  while (offset < line.length) {
    if (offset + chunkChars >= line.length) {
      chunks.push(line.slice(offset));
      return;
    }
    let end = offset + chunkChars;
    const window = line.slice(offset, end + 16);
    const space = window.lastIndexOf(' ');
    if (space > chunkChars * 0.4) {
      end = offset + space + 1;
    }
    chunks.push(line.slice(offset, end));
    offset = end;
  }
}

/**
 * Split Markdown into stable chunks near word boundaries for UI progressive reveal.
 * Never splits a line that starts with `## ` (keeps structured headings intact).
 */
export function chunkMarkdownForReveal(
  text: string,
  chunkChars = ANSWER_REVEAL_CHUNK_CHARS,
): string[] {
  const raw = text ?? '';
  if (!raw) {
    return [];
  }
  if (chunkChars <= 0 || raw.length <= chunkChars) {
    return [raw];
  }

  const parts = raw.split(/(?<=\n)/);
  const chunks: string[] = [];
  let buf = '';

  const flush = (): void => {
    if (buf) {
      chunks.push(buf);
      buf = '';
    }
  };

  for (const part of parts) {
    const isHeading = /^\s*##\s/.test(part);
    if (isHeading) {
      flush();
      chunks.push(part);
      continue;
    }
    if (!buf) {
      if (part.length <= chunkChars) {
        buf = part;
      } else {
        pushWordChunks(chunks, part, chunkChars);
      }
      continue;
    }
    if (buf.length + part.length <= chunkChars) {
      buf += part;
      continue;
    }
    flush();
    if (part.length <= chunkChars) {
      buf = part;
    } else {
      pushWordChunks(chunks, part, chunkChars);
    }
  }
  flush();
  return chunks.filter((c) => c.length > 0);
}
