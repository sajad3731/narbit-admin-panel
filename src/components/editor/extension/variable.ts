import { Node, mergeAttributes } from '@tiptap/core';

import { editorClasses } from '../classes';

// ----------------------------------------------------------------------

/**
 * Inline, atomic node that represents a `{{TOKEN}}` placeholder.
 *
 * In the document it lives as a real node (a non-editable "chip"), so it can't
 * be half-deleted and is visually distinct. On the wire it serializes back to a
 * bare `{{TOKEN}}` string via `serializeVariables`, and a saved template is
 * re-hydrated into chips via `deserializeVariables`. Both transforms key off our
 * own `data-type="variable"` markup / the exact `{{...}}` token, so they are
 * deterministic — not heuristics over the user's prose.
 */

export interface VariableAttributes {
  id: string;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    variable: {
      insertVariable: (id: string) => ReturnType;
    };
  }
}

// Token the backend understands, e.g. `{{USER_NAME}}`.
export const VARIABLE_TOKEN_REGEX = /\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g;

const DATA_TYPE = 'variable';

// ----------------------------------------------------------------------

export const Variable = Node.create({
  name: 'variable',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  draggable: false,

  addAttributes() {
    return {
      id: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-id') ?? '',
        renderHTML: (attributes) => ({ 'data-id': (attributes as VariableAttributes).id }),
      },
    };
  },

  parseHTML() {
    return [{ tag: `span[data-type="${DATA_TYPE}"]` }];
  },

  renderHTML({ node, HTMLAttributes }) {
    const id = (node.attrs as VariableAttributes).id;
    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-type': DATA_TYPE,
        class: editorClasses.content.variable,
      }),
      `{{${id}}}`,
    ];
  },

  renderText({ node }) {
    return `{{${(node.attrs as VariableAttributes).id}}}`;
  },

  addCommands() {
    return {
      insertVariable:
        (id: string) =>
        ({ commands }) =>
          // Trailing space so the caret lands after the (atomic) chip and the
          // user can keep typing instead of being stuck inside the node.
          commands.insertContent([
            { type: this.name, attrs: { id } },
            { type: 'text', text: ' ' },
          ]),
    };
  },
});

// ----------------------------------------------------------------------

/**
 * `<span data-type="variable" data-id="X">{{X}}</span>` → `{{X}}`
 * Run on the editor's HTML output before sending it to the backend.
 */
export function serializeVariables(html: string): string {
  return html.replace(/<span\b[^>]*\bdata-type="variable"[^>]*>.*?<\/span>/g, (match) => {
    const id = match.match(/\bdata-id="([^"]+)"/)?.[1];
    return id ? `{{${id}}}` : match;
  });
}

/**
 * `{{X}}` → `<span data-type="variable" data-id="X"></span>`
 * Run on the saved HTML before loading it into the editor so tokens render as chips.
 */
export function deserializeVariables(html: string): string {
  return html.replace(
    VARIABLE_TOKEN_REGEX,
    (_match, id: string) => `<span data-type="${DATA_TYPE}" data-id="${id}"></span>`
  );
}
