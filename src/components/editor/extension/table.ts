import type { JSONContent } from '@tiptap/core';

import { Table as TableExtension, renderTableToMarkdown } from '@tiptap/extension-table';

// ----------------------------------------------------------------------

/**
 * Stand-in for a literal `|` while the table is being serialized.
 *
 * The escape can't be written as `\|` up front: the inline renderer escapes the
 * backslash on its way out, turning it into `\\|` and leaving the pipe bare. So
 * the pipes are swapped for a character the renderer has no opinion about, and
 * swapped back — now escaped — once rendering is done.
 */
const PIPE_PLACEHOLDER = '\u0000';

function replacePipes(node: JSONContent): JSONContent {
  if (node.type === 'text' && typeof node.text === 'string') {
    return { ...node, text: node.text.replace(/\|/g, PIPE_PLACEHOLDER) };
  }

  if (!node.content) return node;

  return { ...node, content: node.content.map(replacePipes) };
}

/**
 * `@tiptap/extension-table`'s Table with pipe-safe markdown serialization.
 *
 * The upstream serializer joins cells with `|` but never escapes the pipes
 * *inside* them, so a cell containing one ("A | B", a regex, a keyboard
 * shortcut) serializes to a row with too many columns — which then parses back
 * as a different, mangled table on the next load. Swapping at the text-node
 * level covers link labels and code spans too, and the parser un-escapes `\|`
 * back to a plain pipe, so the value round-trips.
 *
 * The only visible cost is column padding: the placeholder is one character
 * narrower than the `\|` it becomes, so a row holding a pipe ends up slightly
 * under-padded in the raw markdown. Rendering is unaffected.
 */
export const Table = TableExtension.extend({
  renderMarkdown(node, helpers) {
    return renderTableToMarkdown(replacePipes(node), helpers).replace(
      new RegExp(PIPE_PLACEHOLDER, 'g'),
      '\\|'
    );
  },
});
