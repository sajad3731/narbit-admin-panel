import type { EditorProps } from './types';

import { debounce } from 'es-toolkit';
import { common, createLowlight } from 'lowlight';
import { mergeClasses } from 'minimal-shared/utils';
import ImageExtension from '@tiptap/extension-image';
import StarterKitExtension from '@tiptap/starter-kit';
import TextAlignExtension from '@tiptap/extension-text-align';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';
import { Placeholder as PlaceholderExtension } from '@tiptap/extensions';
import CodeBlockLowlightExtension from '@tiptap/extension-code-block-lowlight';
import { useEditor, EditorContent, ReactNodeViewRenderer } from '@tiptap/react';

import Box from '@mui/material/Box';
import Portal from '@mui/material/Portal';
import Backdrop from '@mui/material/Backdrop';
import FormHelperText from '@mui/material/FormHelperText';

import { EditorRoot } from './styles';
import { editorClasses } from './classes';
import { Toolbar } from './components/toolbar';
import { VariableBar } from './components/variable-bar';
import { BubbleToolbar } from './components/bubble-toolbar';
import { CodeHighlightBlock } from './components/code-highlight-block';
import { ClearFormat as ClearFormatExtension } from './extension/clear-format';
import { TextTransform as TextTransformExtension } from './extension/text-transform';
import {
  Variable as VariableExtension,
  serializeVariables,
  deserializeVariables,
} from './extension/variable';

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
  variables,
  immediatelyRender = false,
  ref: contentRef,
  value: initialContent = '',
  placeholder = 'Write something awesome...',
  ...other
}: EditorProps) {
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

  // When variables are enabled, `{{TOKEN}}` strings round-trip through chip nodes:
  // tokens are wrapped into nodes on the way in, and unwrapped back to `{{TOKEN}}` on the way out.
  const inputContent = useMemo(
    () => (variablesEnabled ? deserializeVariables(initialContent) : initialContent),
    [variablesEnabled, initialContent]
  );

  // The last value the editor itself emitted. Used to tell the user's own edits
  // (echoing back through `onChange`) apart from a genuine external value change
  // (initial load, switching configs, `form.reset` after a save) so we only
  // re-seed the document on the latter — and never fight the caret mid-typing.
  const lastSyncedRef = useRef<string>(initialContent);

  const debouncedOnChange = useMemo(
    () =>
      debounce((html: string) => {
        const value = variablesEnabled ? serializeVariables(html) : html;
        lastSyncedRef.current = value;
        onChange?.(value);
      }, 200),
    [onChange, variablesEnabled]
  );

  const editor = useEditor({
    editable,
    immediatelyRender,
    content: inputContent,
    shouldRerenderOnTransaction: !!rerenderKey,
    onUpdate: (ctx) => {
      const html = ctx.editor.getHTML();
      debouncedOnChange(html);
    },
    extensions: [
      StarterKitExtension.configure({
        codeBlock: false,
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
      TextAlignExtension.configure({ types: ['heading', 'paragraph'] }),
      ImageExtension.configure({ HTMLAttributes: { class: editorClasses.content.image } }),
      PlaceholderExtension.configure({
        placeholder,
        emptyEditorClass: editorClasses.content.placeholder,
      }),
      CodeBlockLowlightExtension.extend({
        addNodeView: () => ReactNodeViewRenderer(CodeHighlightBlock),
      }).configure({ lowlight }),
      // Custom extensions
      TextTransformExtension,
      ClearFormatExtension,
      ...(variablesEnabled ? [VariableExtension] : []),
    ],
    ...other,
  });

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
  // An empty document serializes to `<p></p>`, so normalize it to '' before
  // comparing. If the incoming value already matches what the editor last
  // emitted, it's the user's own edit coming back — skip it to avoid resetting
  // the caret. Otherwise it's an external change (load / config switch / reset)
  // and we re-seed without emitting an update (so it doesn't mark the form dirty).
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;

    const normalize = (html: string) => (html === '<p></p>' ? '' : html);
    const incoming = normalize(initialContent);

    if (incoming === normalize(lastSyncedRef.current)) return;

    lastSyncedRef.current = initialContent;
    editor.commands.setContent(inputContent, { emitUpdate: false });
  }, [editor, initialContent, inputContent]);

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
