import type { TypographyProps } from '@mui/material/Typography';
import type { ReactNode } from 'react';

export interface VerticalItemProps {
  title?: string | null;
  /** Plain text, or anything that renders in its place (a chip, a copyable value). */
  text?: ReactNode;
  badge?: any;
  value?: any;
  isLoading?: boolean;
  titleTypographyProps?: TypographyProps;
  textTypographyProps?: TypographyProps;
}
