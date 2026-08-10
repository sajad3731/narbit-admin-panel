import type { Editor as TiptapEditor } from '@tiptap/react';
import type { EditorProps } from './types';

import CodeBlockLowlightExtension from '@tiptap/extension-code-block-lowlight';
import ImageExtension from '@tiptap/extension-image';
import { Placeholder as PlaceholderExtension } from '@tiptap/extensions';
import { TableKit as TableKitExtension } from '@tiptap/extension-table';
import { Markdown as MarkdownExtension } from '@tiptap/markdown';
import { EditorContent, ReactNodeViewRenderer, useEditor } from '@tiptap/react';
import StarterKitExtension from '@tiptap/starter-kit';
import { debounce } from 'es-toolkit';
import { common, createLowlight } from 'lowlight';
import { mergeClasses } from 'minimal-shared/utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';
import Portal from '@mui/material/Portal';

import { editorClasses } from './classes';
import { BubbleToolbar } from './components/bubble-toolbar';
import { CodeHighlightBlock } from './components/code-highlight-block';
import { Toolbar } from './components/toolbar';
import { VariableBar } from './components/variable-bar';
import { ClearFormat as ClearFormatExtension } from './extension/clear-format';
import { Table as TableExtension } from './extension/table';
import { Variable as VariableExtension } from './extension/variable';
import { EditorRoot } from './styles';
import { htmlToPlainText, isHtmlContent } from './utils';

// ----------------------------------------------------------------------

export function Editor({
  sx,
  error,
  onChange,
  slotProps,
  helperText,
  resetValue,
  className,
  editable = true,
  fullItem = false,
  format = 'markdown',
  variables,
  immediatelyRender = false,
  ref: contentRef,
  value: initialContent = '',
  placeholder = 'Write something awesome...',
  ...other
}: EditorProps) {
  const isHtmlFormat = format === 'html';

  const [fullscreen, setFullscreen] = useState(false);
  const [rerenderKey, setRerenderKey] = useState(0);

  const lowlight = useMemo(() => createLowlight(common), []);

  // Enabled whenever the prop is provided (even an empty list). This must NOT
  // depend on the list's length: the variables arrive from an async fetch, but
  // the extension/commands are fixed at editor-creation time — gating on length
  // would create the editor before the data lands and leave `insertVariable`
  // unregistered. Length only governs whether the chip bar has anything to show.
  const variablesEnabled = variables != null;
  const hasVariableChips = !!variables?.length;

  // In markdown mode, values stored before the switch to markdown are HTML
  // templates. They can't round-trip through a markdown editor — the tags would
  // either show up literally or be dropped — so they are flattened to plain text
  // and the author restyles them with markdown from there.
  //
  // In HTML mode there is nothing to flatten: HTML *is* the storage format, so
  // the value goes in untouched.
  const inputContent = useMemo(
    () =>
      !isHtmlFormat && isHtmlContent(initialContent)
        ? htmlToPlainText(initialContent)
        : initialContent,
    [initialContent, isHtmlFormat]
  );

  // The last value the editor itself emitted. Used to tell the user's own edits
  // (echoing back through `onChange`) apart from a genuine external value change
  // (initial load, switching configs, `form.reset` after a save) so we only
  // re-seed the document on the latter — and never fight the caret mid-typing.
  const lastSyncedRef = useRef<string>(initialContent);

  // `editorProps` is built before `useEditor` returns, so the paste handler
  // reaches the instance through a ref rather than closing over it.
  const editorRef = useRef<TiptapEditor | null>(null);

  const debouncedOnChange = useMemo(
    () =>
      debounce((serialized: string) => {
        lastSyncedRef.current = serialized;
        onChange?.(serialized);
      }, 200),
    [onChange]
  );

  const editor = useEditor({
    editable,
    immediatelyRender,
    content: inputContent,
    contentType: isHtmlFormat ? 'html' : 'markdown',
    shouldRerenderOnTransaction: !!rerenderKey,
    onUpdate: (ctx) => {
      debouncedOnChange(isHtmlFormat ? ctx.editor.getHTML() : ctx.editor.getMarkdown());
    },
    editorProps: {
      // Pasting an HTML *template* means pasting its source, which arrives as
      // `text/plain` with no `text/html` flavour alongside it — ProseMirror would
      // drop it in verbatim and the tags would show up as literal text. In HTML
      // mode we parse it instead, so an author can paste a template straight in.
      handlePaste: isHtmlFormat
        ? (view, event) => {
            const clipboard = event.clipboardData;
            if (!clipboard || clipboard.getData('text/html')) return false;

            const text = clipboard.getData('text/plain');
            if (!isHtmlContent(text)) return false;

            event.preventDefault();
            editorRef.current?.commands.insertContent(text);
            return true;
          }
        : undefined,
    },
    extensions: [
      StarterKitExtension.configure({
        codeBlock: false,
        // Markdown has no underline syntax — keeping the mark would mean either
        // losing it on save or smuggling an `<u>` tag into the message. HTML
        // stores it natively, so it's available there.
        underline: isHtmlFormat ? undefined : false,
        code: { HTMLAttributes: { class: editorClasses.content.codeInline } },
        heading: { HTMLAttributes: { class: editorClasses.content.heading } },
        horizontalRule: { HTMLAttributes: { class: editorClasses.content.hr } },
        listItem: { HTMLAttributes: { class: editorClasses.content.listItem } },
        blockquote: { HTMLAttributes: { class: editorClasses.content.blockquote } },
        bulletList: { HTMLAttributes: { class: editorClasses.content.bulletList } },
        orderedList: { HTMLAttributes: { class: editorClasses.content.orderedList } },
        link: {
          openOnClick: false,
          HTMLAttributes: { class: editorClasses.content.link },
        },
      }),
      ImageExtension.configure({ HTMLAttributes: { class: editorClasses.content.image } }),
      // GFM pipe tables. The extension ships its own markdown tokenizer +
      // serializer, so tables round-trip through `getMarkdown()` unchanged.
      TableKitExtension.configure({
        // Replaced by our pipe-escaping subclass below.
        table: false,
        tableRow: { HTMLAttributes: { class: editorClasses.content.tableRow } },
        tableCell: { HTMLAttributes: { class: editorClasses.content.tableCell } },
        tableHeader: { HTMLAttributes: { class: editorClasses.content.tableHeader } },
      }),
      TableExtension.configure({
        resizable: editable,
        renderWrapper: true,
        HTMLAttributes: { class: editorClasses.content.table },
      }),
      PlaceholderExtension.configure({
        placeholder,
        emptyEditorClass: editorClasses.content.placeholder,
      }),
      CodeBlockLowlightExtension.extend({
        addNodeView: () => ReactNodeViewRenderer(CodeHighlightBlock),
      }).configure({ lowlight }),
      // Only needed for the markdown (de)serializer and its input rules; in HTML
      // mode it would also rewrite pasted markdown-ish text behind the author's back.
      ...(isHtmlFormat ? [] : [MarkdownExtension]),
      // Custom extensions
      ClearFormatExtension,
      ...(variablesEnabled ? [VariableExtension] : []),
    ],
    ...other,
  });

  editorRef.current = editor ?? null;

  const handleToggleFullscreen = useCallback(() => {
    editor?.unmount();
    setFullscreen((prev) => !prev);
    setRerenderKey((prev) => prev + 1);
  }, [editor]);

  const handleExitFullscreen = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        editor?.unmount();
        setFullscreen(false);
        setRerenderKey((prev) => prev + 1);
      }
    },
    [editor]
  );

  // Keep the document in sync with the `value` prop on external changes only.
  // Trailing whitespace differs between what the serializer emits and what comes
  // back from the backend, so compare trimmed. If the incoming value already
  // matches what the editor last emitted, it's the user's own edit coming back —
  // skip it to avoid resetting the caret. Otherwise it's an external change
  // (load / config switch / reset) and we re-seed without emitting an update (so
  // it doesn't mark the form dirty).
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;

    if (initialContent.trim() === lastSyncedRef.current.trim()) return;

    lastSyncedRef.current = initialContent;
    editor.commands.setContent(inputContent, {
      contentType: isHtmlFormat ? 'html' : 'markdown',
      emitUpdate: false,
    });
  }, [editor, initialContent, inputContent, isHtmlFormat]);

  useEffect(() => {
    if (!fullscreen) return undefined;

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleExitFullscreen);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleExitFullscreen);
    };
  }, [fullscreen, handleExitFullscreen]);

  return (
    <Portal disablePortal={!fullscreen}>
      {fullscreen && <Backdrop open sx={[(theme) => ({ zIndex: theme.zIndex.modal - 1 })]} />}

      <Box
        {...slotProps?.wrapper}
        sx={[
          { display: 'flex', flexDirection: 'column' },
          ...(Array.isArray(slotProps?.wrapper?.sx)
            ? slotProps.wrapper.sx
            : [slotProps?.wrapper?.sx]),
        ]}
      >
        <EditorRoot
          className={mergeClasses([editorClasses.root, className], {
            [editorClasses.state.error]: !!error,
            [editorClasses.state.disabled]: !editable,
            [editorClasses.state.fullscreen]: fullscreen,
          })}
          sx={sx}
        >
          {editor && !editor.isDestroyed && (
            <>
              <Toolbar
                editor={editor}
                format={format}
                fullItem={fullItem}
                fullscreen={fullscreen}
                onToggleFullscreen={handleToggleFullscreen}
              />
              <BubbleToolbar editor={editor} />
              <EditorContent
                ref={contentRef}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                editor={editor}
                className={editorClasses.content.root}
              />
            </>
          )}
        </EditorRoot>

        {editor && !editor.isDestroyed && editable && hasVariableChips && (
          <VariableBar editor={editor} variables={variables!} />
        )}

        {helperText && <FormHelperText error={!!error}>{helperText}</FormHelperText>}
      </Box>
    </Portal>
  );
}
