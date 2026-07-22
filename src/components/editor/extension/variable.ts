import { Node, mergeAttributes } from '@tiptap/core';

import { editorClasses } from '@/components/editor/classes';

// ----------------------------------------------------------------------

/**
 * Inline, atomic node that represents a `{TOKEN}` placeholder.
 *
 * In the document it lives as a real node (a non-editable "chip"), so it can't
 * be half-deleted and is visually distinct. On the wire it is plain `{TOKEN}`
 * text: the markdown spec below renders the chip back to `{TOKEN}`, and a custom
 * tokenizer turns `{TOKEN}` in a saved template back into a chip. Both key off
 * the exact `{...}` token, so they are deterministic — not heuristics over the
 * user's prose.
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

// Token the backend understands, e.g. `{USER_NAME}`.
export const VARIABLE_TOKEN_REGEX = /\{\s*([A-Za-z0-9_]+)\s*\}/g;

const DATA_TYPE = 'variable';

// ----------------------------------------------------------------------

export const Variable = Node.create({
  name: 'variable',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  draggable: false,
  // The markdown serializer doesn't wrap marks around custom inline nodes, so a
  // bolded chip would lose its emphasis on save. Disallowing marks on the node
  // keeps the document honest: the chip simply can't be styled, instead of
  // looking styled in the editor and arriving plain.
  marks: '',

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
      `{${id}}`,
    ];
  },

  renderText({ node }) {
    return `{${(node.attrs as VariableAttributes).id}}`;
  },

  // `{TOKEN}` is not markdown syntax, so the node brings its own tokenizer:
  // marked emits a `variable` token for it, which parses into this node, and the
  // node renders back to the bare token. Registered only when the extension is
  // loaded (i.e. when the field declares variables) — elsewhere `{X}` stays text.
  markdownTokenName: DATA_TYPE,

  markdownTokenizer: {
    name: DATA_TYPE,
    level: 'inline',
    start: '{',
    tokenize: (src: string) => {
      const match = /^\{\s*([A-Za-z0-9_]+)\s*\}/.exec(src);
      if (!match) return undefined;

      return { type: DATA_TYPE, raw: match[0], id: match[1] };
    },
  },

  parseMarkdown: (token, helpers) => helpers.createNode(DATA_TYPE, { id: token.id ?? '' }),

  renderMarkdown: (node) => `{${(node.attrs as VariableAttributes | undefined)?.id ?? ''}}`,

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
