import type { BoxProps } from '@mui/material/Box';
import type { ButtonBaseProps } from '@mui/material/ButtonBase';
import type { SxProps, Theme } from '@mui/material/styles';
import type { Editor, UseEditorOptions } from '@tiptap/react';

// ----------------------------------------------------------------------

/**
 * A `{KEY}` placeholder that can be inserted into the editor.
 * `key` is the token (e.g. `USER_NAME`), `label`/`description` are UI-only.
 */
export type EditorVariable = {
  key: string;
  label: string;
  description?: string;
};

/**
 * The serialization format the editor reads and writes.
 *
 * `markdown` (the default) is what every notification channel uses. `html` is
 * opted into by the email channel alone, whose templates are stored as HTML
 * (`is_html`) on the backend.
 */
export type EditorFormat = 'markdown' | 'html';

export type EditorProps = UseEditorOptions & {
  value?: string;
  format?: EditorFormat;
  error?: boolean;
  fullItem?: boolean;
  className?: string;
  sx?: SxProps<Theme>;
  resetValue?: boolean;
  placeholder?: string;
  variables?: EditorVariable[];
  helperText?: React.ReactNode;
  onChange?: (value: string) => void;
  slotProps?: {
    wrapper?: BoxProps;
  };
  ref?: React.RefObject<HTMLDivElement | null> | React.RefCallback<HTMLDivElement | null>;
};

export type EditorToolbarProps = {
  editor: Editor;
  fullscreen: boolean;
  format?: EditorFormat;
  onToggleFullscreen: () => void;
  fullItem?: EditorProps['fullItem'];
};

export type EditorToolbarItemProps = ButtonBaseProps & {
  label?: string;
  active?: boolean;
  icon?: React.ReactNode;
};
