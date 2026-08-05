import type { Editor } from '@tiptap/react';
import type { TextHeadingLevel } from './heading-block';

import { useEditorState } from '@tiptap/react';

// ----------------------------------------------------------------------

export type UseToolbarStateReturn = {
  isBold: boolean;
  isCode: boolean;
  isLink: boolean;
  isTable: boolean;
  isItalic: boolean;
  isStrike: boolean;
  isUnderline: boolean;
  isCodeBlock: boolean;
  isBulletList: boolean;
  isBlockquote: boolean;
  isOrderedList: boolean;
  isTextLevel: (value: TextHeadingLevel) => boolean;
  canUndo: boolean;
  canRedo: boolean;
};

export const useToolbarState = (editor: Editor): UseToolbarStateReturn => {
  const toolbarState = useEditorState({
    editor,
    selector: (ctx) => {
      const canRun = ctx.editor.can().chain().focus();

      return {
        isBold: ctx.editor.isActive('bold'),
        isCode: ctx.editor.isActive('code'),
        isLink: ctx.editor.isActive('link'),
        isTable: ctx.editor.isActive('table'),
        isItalic: ctx.editor.isActive('italic'),
        isStrike: ctx.editor.isActive('strike'),
        isUnderline: ctx.editor.isActive('underline'),
        isCodeBlock: ctx.editor.isActive('codeBlock'),
        isBulletList: ctx.editor.isActive('bulletList'),
        isBlockquote: ctx.editor.isActive('blockquote'),
        isOrderedList: ctx.editor.isActive('orderedList'),
        isTextLevel: (value: TextHeadingLevel) =>
          value
            ? ctx.editor.isActive('heading', { level: value })
            : ctx.editor.isActive('paragraph'),
        canUndo: canRun.undo().run(),
        canRedo: canRun.redo().run(),
      };
    },
  });

  return toolbarState;
};
