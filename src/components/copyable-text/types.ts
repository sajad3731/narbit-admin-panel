import type { TypographyProps } from '@mui/material';
import type { ReactNode } from 'react';

export interface CopyableTextProps {
  text?: string | null | number;
  copyableText?: string | number | null;
  tooltip?: boolean;
  /**
   * Optional custom content to render in place of the default text. When
   * provided, clicking still copies `copyableText ?? text` to the clipboard.
   */
  children?: ReactNode;
  typographyProps?: TypographyProps;
}
