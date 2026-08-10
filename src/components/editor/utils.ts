// ----------------------------------------------------------------------

/**
 * Whether the editor's serialized value has no meaningful content.
 *
 * A visually-empty markdown document serializes to `''`, but whitespace-only
 * values can still arrive from the backend, so `!value` alone is not enough. An
 * image or a `{TOKEN}` placeholder counts as content even though it carries no
 * prose.
 *
 * In HTML mode an empty document is never the empty string — it serializes to
 * `<p></p>` — so the markup is stripped before the same whitespace test runs.
 * Void tags that render something on their own (an image, a rule) are content.
 */
export function isEditorContentEmpty(value?: string | null): boolean {
  if (!value) return true;
  if (/!\[[^\]]*\]\([^)]+\)/.test(value)) return false;

  if (isHtmlContent(value)) {
    if (/<(img|hr|table|iframe)\b/i.test(value)) return false;

    return htmlToPlainText(value).length === 0;
  }

  return value.trim().length === 0;
}

// ----------------------------------------------------------------------

const HTML_TAG_REGEX = /<\/?[a-z][^>]*>/i;

const BLOCK_BREAK_REGEX = /<\/(p|div|h[1-6]|li|tr|blockquote|pre)\s*>|<br\s*\/?>/gi;

const HTML_ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
};

/** Whether a stored value still holds the legacy HTML template markup. */
export function isHtmlContent(value?: string | null): boolean {
  return !!value && HTML_TAG_REGEX.test(value);
}

const TABLE_REGEX = /<table\b[^>]*>([\s\S]*?)<\/table\s*>/gi;

const TABLE_ROW_REGEX = /<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi;

const TABLE_CELL_REGEX = /<(t[hd])\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;

/** Decode the entity forms the legacy templates actually use. */
function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_match, code: string) => String.fromCharCode(Number(code)))
    .replace(/&[a-z]+;/gi, (entity) => HTML_ENTITIES[entity.toLowerCase()] ?? entity)
    .replace(/\u00a0/g, ' ');
}

/**
 * Flatten a table cell to a single line of markdown-safe text.
 *
 * A GFM cell can't contain a line break, and an unescaped `|` would be read as
 * a column boundary — so both are neutralized here rather than in the caller.
 */
function tableCellToText(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

/**
 * Rewrite `<table>` markup as a GFM pipe table.
 *
 * Unlike the rest of the legacy markup, tables *do* have a markdown equivalent
 * the editor understands, so they're converted before the generic tag-stripping
 * below gets to them (which would otherwise smear the cells into loose lines).
 *
 * GFM has no way to express a table without a header row, so when the source has
 * no `<th>` the first row is promoted to the header. Ragged rows are padded to
 * the widest row — a short row would otherwise break the table for the parser.
 * Anything a pipe table can't carry (colspan/rowspan, nested blocks, captions)
 * is flattened to text, which is the same trade the rest of this function makes.
 */
function htmlTablesToMarkdown(html: string): string {
  return html.replace(TABLE_REGEX, (match, body: string) => {
    const rows = [...String(body).matchAll(TABLE_ROW_REGEX)].map((row) =>
      [...row[1].matchAll(TABLE_CELL_REGEX)].map((cell) => tableCellToText(cell[2]))
    );

    const cellRows = rows.filter((row) => row.length > 0);
    if (!cellRows.length) return match;

    const columnCount = Math.max(...cellRows.map((row) => row.length));

    const toLine = (row: (typeof cellRows)[number]) =>
      `| ${Array.from({ length: columnCount }, (_, index) => row[index] ?? '').join(' | ')} |`;

    const [headerRow, ...bodyRows] = cellRows;

    const lines = [
      toLine(headerRow),
      `| ${Array.from({ length: columnCount }, () => '---').join(' | ')} |`,
      ...bodyRows.map(toLine),
    ];

    return `\n\n${lines.join('\n')}\n\n`;
  });
}

/**
 * Flatten a legacy HTML template down to plain text.
 *
 * The editor speaks markdown now, so previously-saved HTML can't round-trip: the
 * tags would either be shown literally or silently dropped. Instead we strip the
 * markup and keep the words — the block boundaries become blank lines so the
 * message stays readable — and let the author restyle it with markdown. Tables
 * are the exception: they have a markdown equivalent, so they're converted
 * rather than flattened.
 *
 * `{TOKEN}` placeholders survive untouched (they're text, not markup). The
 * result is fed to the editor as markdown, so any markdown-significant
 * characters that happened to sit in the old copy are read as markdown.
 */
export function htmlToPlainText(html: string): string {
  const withMarkdownTables = htmlTablesToMarkdown(html)
    .replace(BLOCK_BREAK_REGEX, '\n\n')
    .replace(/<[^>]*>/g, '');

  // Cell text is decoded in `tableCellToText` already (the escaping there needs
  // the decoded form); this pass covers everything outside a table.
  return decodeEntities(withMarkdownTables)
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
