// ----------------------------------------------------------------------

/**
 * Whether the editor's serialized markdown has no meaningful content.
 *
 * A visually-empty document serializes to `''`, but whitespace-only values can
 * still arrive from the backend, so `!value` alone is not enough. An image or a
 * `{TOKEN}` placeholder counts as content even though it carries no prose.
 */
export function isEditorContentEmpty(markdown?: string | null): boolean {
  if (!markdown) return true;
  if (/!\[[^\]]*\]\([^)]+\)/.test(markdown)) return false;

  return markdown.trim().length === 0;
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

/**
 * Flatten a legacy HTML template down to plain text.
 *
 * The editor speaks markdown now, so previously-saved HTML can't round-trip: the
 * tags would either be shown literally or silently dropped. Instead we strip the
 * markup and keep the words — the block boundaries become blank lines so the
 * message stays readable — and let the author restyle it with markdown.
 *
 * `{TOKEN}` placeholders survive untouched (they're text, not markup). The
 * result is fed to the editor as markdown, so any markdown-significant
 * characters that happened to sit in the old copy are read as markdown.
 */
export function htmlToPlainText(html: string): string {
  return html
    .replace(BLOCK_BREAK_REGEX, '\n\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&#(\d+);/g, (_match, code: string) => String.fromCharCode(Number(code)))
    .replace(/&[a-z]+;/gi, (entity) => HTML_ENTITIES[entity.toLowerCase()] ?? entity)
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
