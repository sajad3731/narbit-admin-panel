// ----------------------------------------------------------------------

/**
 * Whether the editor's serialized HTML has no meaningful content.
 *
 * The editor serializes an empty document to `<p></p>` — a non-empty string —
 * so a plain `!value` check treats a visually-empty editor as filled. This
 * strips tags/entities and also treats an image or a `{{TOKEN}}` placeholder as
 * content.
 */
export function isEditorContentEmpty(html?: string | null): boolean {
  if (!html) return true;
  if (/<img\b/i.test(html)) return false;

  const text = html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;|&#160;|\u00a0/gi, '')
    .trim();

  return text.length === 0;
}
